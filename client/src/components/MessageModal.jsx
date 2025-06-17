import "../styles/components/MessageModal.css";

const MessageModal = ({ show, onClose, message }) => {
  if (!show) {
    return null;
  }

  console.log("message: ", message);

  return (
    <div className="modal-overlay">
      <div className="modal-content liquidGlass-wrapper">
        <div class="liquidGlass-effect"></div>
        <div class="liquidGlass-tint"></div>
        <div class="liquidGlass-shine"></div>

        <div className="flex-column flex-between w-100">
          <div className="modal-header">
            <h2 className="modal-title">
              {message.title ? message.title : "Error"}
            </h2>
          </div>
          <div className="modal-body">
            {message.body ? message.body : "Oops, something wen wrong"}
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
