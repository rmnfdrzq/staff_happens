import { useNavigate } from "react-router-dom";
import "../../styles/components/Modal.css";

const MessageModal = ({ show, onClose, message, onAction }) => {
  const navigate = useNavigate();

  /**
   * Handles the closing of the message modal.
   * This function conditionally navigates to a specified path if `message.navigate` is provided
   * and then calls the `onClose` prop to hide the modal.
   *
   * @returns {void}
   */
  const handleClose = () => {
    if (message.navigate && message.navigate.length > 0)
      navigate(message.navigate);
    onClose();
  };

  return (
    show && (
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
              {message?.body
                ? message?.body
                : "Oops, something went wrong... Please, try again"}
            </div>
            <div className="modal-footer">
              {message.options?.length > 0 ? (
                <div className="flex-row gap-l">
                  {message.options.map((option) => {
                    return (
                      <button
                        onClick={() => onAction(option)}
                        className="btn btn-primary"
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <button
                  onClick={() => handleClose()}
                  className="btn btn-primary"
                >
                  OK
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  );
};

export default MessageModal;
