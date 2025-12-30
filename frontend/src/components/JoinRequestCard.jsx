function JoinRequestCard({ request, onAction }) {
  const isPending = request.status === 'pending';

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800">{request.itemName}</p>
          <p className="text-xs text-slate-500">₹{request.itemPrice}</p>
          <p className="text-xs text-slate-500">{request.requester.name} · {request.requester.hostel}</p>
          {request.note && <p className="mt-1 text-xs text-slate-500">{request.note}</p>}
        </div>
        <span className="text-xs font-semibold uppercase text-slate-400">{request.status}</span>
      </div>
      {request.itemLink && (
        <a
          href={request.itemLink}
          target="_blank"
          rel="noreferrer"
          className="mt-2 block text-xs font-medium text-brand-600"
        >
          View item link
        </a>
      )}
      {isPending && (
        <div className="mt-3 flex gap-3">
          <button
            className="flex-1 rounded-full bg-emerald-500 px-3 py-1 text-sm font-semibold text-white"
            onClick={() => onAction('accepted', request._id)}
          >
            Accept
          </button>
          <button
            className="flex-1 rounded-full border border-rose-200 px-3 py-1 text-sm font-semibold text-rose-500"
            onClick={() => onAction('rejected', request._id)}
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}

export default JoinRequestCard;
