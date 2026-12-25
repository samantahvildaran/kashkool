import { useLocation } from "react-router";
import OrderSuccessDetails from "./OrderSuccessDetails";

function SuccessMeltedPage() {
  const { state } = useLocation();
  const response = state.response.data;
  return <OrderSuccessDetails orderData={response} />;
}

export default SuccessMeltedPage;
