import { useNavigate, useSearchParams } from "react-router";
import TermsAndConditionsModal from "../../../components/TermsAndConditionsModal";

const TermsPage = () => {
  const [searchParams] = useSearchParams()

  const backUrl: string = searchParams.get('backUrl') || '/login'

  const navigate = useNavigate();

  const handleAcceptTerms = () => {
    navigate(backUrl);
  };

  return (
    <TermsAndConditionsModal
      onAccept={handleAcceptTerms}
      isModal={false}
    />
  );
};

export default TermsPage;
