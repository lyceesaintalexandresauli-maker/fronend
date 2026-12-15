import { useEffect } from "react";
import PageLoader from "../components/PageLoader";

const LIAISON_APP_URL = "https://tvet-liaison-client.onrender.com/";

export default function AipLiaisonRedirect() {
  useEffect(() => {
    window.location.replace(LIAISON_APP_URL);
  }, []);

  return <PageLoader label="Opening AIP Liaison..." />;
}
