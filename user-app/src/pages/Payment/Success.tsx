import { useLocation } from "react-router";
import OrderSuccessDetails from "./OrderSuccessDetails";

function SuccessPage() {
  const { state } = useLocation();
  const response = state.response.data;
  return <OrderSuccessDetails orderData={response} />;
}

export default SuccessPage;
