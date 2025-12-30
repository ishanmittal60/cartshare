import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 40 },
    { duration: '2m', target: 60 },
    { duration: '30s', target: 0 },
  ],
};

function login(baseUrl, email, password) {
  const res = http.post(`${baseUrl}/auth/login`, JSON.stringify({ email, password }), {
    headers: { 'Content-Type': 'application/json' },
  });
  check(res, { 'login success': (r) => r.status === 200 });
  const body = res.json();
  return body?.token;
}

export function setup() {
  const baseUrl = __ENV.K6_BASE_URL || 'http://localhost:5000/api';
  const ownerToken = login(baseUrl, __ENV.K6_OWNER_EMAIL, __ENV.K6_OWNER_PASSWORD);
  const joinerToken = login(baseUrl, __ENV.K6_JOINER_EMAIL, __ENV.K6_JOINER_PASSWORD);
  if (!ownerToken || !joinerToken) {
    throw new Error('Missing owner/joiner tokens. Provide K6_* env vars.');
  }
  return { baseUrl, ownerToken, joinerToken };
}

export default function ({ baseUrl, ownerToken, joinerToken }) {
  const cartValue = Math.floor(Math.random() * 300) + 100;
  const minCartValue = cartValue + Math.floor(Math.random() * 200) + 50;

  const createPostRes = http.post(
    `${baseUrl}/posts`,
    JSON.stringify({
      cartValue,
      minCartValue,
      deliveryApp: 'Blinkit',
      hostel: 'LoadTest Block',
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
    }
  );
  check(createPostRes, { 'post created': (r) => r.status === 201 });
  const postId = createPostRes.json()?._id;

  if (!postId) {
    return;
  }

  const joinRes = http.post(
    `${baseUrl}/posts/${postId}/join-requests`,
    JSON.stringify({
      itemName: 'LoadTest Snacks',
      itemLink: 'https://example.com/snack',
      itemPrice: minCartValue - cartValue + 10,
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${joinerToken}`,
      },
    }
  );
  check(joinRes, { 'join request created': (r) => r.status === 201 });
  const joinRequestId = joinRes.json()?._id;

  if (joinRequestId) {
    const acceptRes = http.patch(
      `${baseUrl}/join-requests/${joinRequestId}`,
      JSON.stringify({ status: 'accepted' }),
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
      }
    );
    check(acceptRes, { 'join request accepted': (r) => r.status === 200 });
  }

  sleep(1);
}
