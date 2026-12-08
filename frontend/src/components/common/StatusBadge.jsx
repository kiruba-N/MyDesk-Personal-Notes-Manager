function StatusBadge({ status }) {
  return (
    <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
      {status}
    </span>
  );
}

export default StatusBadge;

