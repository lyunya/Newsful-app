import "./Notice.css";

export default function Notice({ title, children, action, onAction, ...rest }) {
  return (
    <div className="notice" {...rest}>
      <p className="notice-title">{title}</p>
      {children && <p>{children}</p>}
      {action && (
        <button type="button" className="button" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}
