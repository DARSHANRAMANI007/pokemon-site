import { useEffect, useRef } from "react";

export default function Modal({ children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="dialog-body">
        <button onClick={onClose}>Close</button>
        {children}
      </div>
    </dialog>
  );
}
