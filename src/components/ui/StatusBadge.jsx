import React from 'react'
import { formatStatusLabel, getStatusStyle } from "../../utils/status";

const StatusBadge = ({
    status,
    type = "job", // default type is "job"
    className = "",
}) => {

  return (
    <span
      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${getStatusStyle(
        type,
        status,
      )} ${className}`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}

export default StatusBadge