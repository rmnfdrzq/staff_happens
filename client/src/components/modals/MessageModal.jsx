import "../../styles/components/Modal.css";

const MessageModal = ({ show, onClose, message }) => {
  if (!show) {
    return null;
  }

  return (
    <div className="message-modal modal-overlay">
      <div className="modal-content liquidGlass-wrapper">
        <div className="liquidGlass-effect"></div>
        <div className="liquidGlass-tint"></div>
        <div className="liquidGlass-shine"></div>

        <div className="flex-column flex-between w-100">
          <div className="modal-header">
            <h2 className="modal-title">
              {message?.title ? message?.title : "Error"}
            </h2>
          </div>
          <div className="modal-body">
            {message?.body ? message?.body : "Oops, something went wrong"}
          </div>
          <div className="modal-footer">
            <button onClick={onClose} className="btn btn-primary">
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageModal;
