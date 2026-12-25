import PlateMark from "./PlateMark";
import "./Loading.css";

export default function Loading({ children }) {
  return (
    <div className="loading" role="status">
      <PlateMark size={56} />
      <p>{children}</p>
    </div>
  );
}
