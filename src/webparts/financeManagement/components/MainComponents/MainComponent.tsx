import * as React from "react";
import { useCallback, useState } from "react";
import "../../../../ExternalRef/CSS/Style.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import styles from "./MainComponent.module.scss";
import companyLogo from "../../../../assets/techalogo.png";
import NavBar from "../NavBar/NavBar";
import Dashboard from "../Dasboard/Dashoard";
import VendorDashboard from "../Vendor/Vendor";
import FreelancerDashboard from "../Freelancer/Freelancer";
import ReadyForPaymentDashboard from "../ReadyForPayment/ReadyForPayment";
import CompletedPaymentDashboard from "../CompletedPayment/CompletedPayment";
import PaymentHistoryForVendorOrFreelancerDashboard from "../PaymentHistoryForVendorOrFreelancer/PaymentHistoryForVendorOrFreelancer";

interface MainComponentProps {
  context: any;
}

const MainComponent: React.FC<MainComponentProps> = ({ context }) => {
  const [selectedMenu, setSelectedMenu] = useState<string>("Dashboard");
  const [openNewRequest, setOpenNewRequest] = useState(false);

  // Drill-down from Vendor / Freelancer into their individual payment history
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [paymentHistoryContext, setPaymentHistoryContext] = useState<{
    type: "vendor" | "freelancer";
    id: number | null;
  }>({
    type: "vendor",
    id: null,
  });

  const handleNewRequestClick = () => {
    setShowPaymentHistory(false);
    setSelectedMenu("Dashboard");
    setOpenNewRequest(true);
  };
  const handleNewRequestOpened = useCallback(() => {
    setOpenNewRequest(false);
  }, []);

  // When switching nav items, always clear the vendor/freelancer drill-down
  const handleMenuChange = (menu: string) => {
    setShowPaymentHistory(false);
    setSelectedMenu(menu);
  };

  const renderContent = () => {
    // Vendor / Freelancer drill-down overrides the current nav screen
    if (showPaymentHistory) {
      return (
        <PaymentHistoryForVendorOrFreelancerDashboard
          context={context}
          navigateType={paymentHistoryContext.type}
          navigateId={paymentHistoryContext.id}
          onBack={() => setShowPaymentHistory(false)}
        />
      );
    }

    switch (selectedMenu) {
      case "Dashboard":
        return (
          <Dashboard
            context={context}
            openNewRequest={openNewRequest}
            onNewRequestOpened={handleNewRequestOpened}
            onNewRequestClick={handleNewRequestClick}
          />
        );

      case "Vendor":
        return (
          <VendorDashboard
            context={context}
            onOpenPaymentHistory={(type, id) => {
              setPaymentHistoryContext({ type, id });
              setShowPaymentHistory(true);
            }}
          />
        );

      case "Freelancer":
        return (
          <FreelancerDashboard
            context={context}
            onOpenPaymentHistory={(type, id) => {
              setPaymentHistoryContext({ type, id });
              setShowPaymentHistory(true);
            }}
          />
        );

      case "ReadyForPayment":
        return <ReadyForPaymentDashboard context={context} />;

      case "PaymentHistory":
        return <CompletedPaymentDashboard context={context} />;

      default:
        return (
          <Dashboard
            context={context}
            openNewRequest={openNewRequest}
            onNewRequestOpened={handleNewRequestOpened}
            onNewRequestClick={handleNewRequestClick}
          />
        );
    }
  };

  return (
    <div className={styles.application}>
      <header className={styles.topBar}>
        <img
          src={companyLogo}
          alt="TechnoRUCS"
          className={styles.companyLogo}
        />
        <div className={styles.productName}>
          <span className={styles.productDot} />
          <span>PAYMENT REQUESTS</span>
        </div>
      </header>
      <div className={styles.workspace}>
        <NavBar
          context={context}
          selectedMenu={selectedMenu}
          setSelectedMenu={handleMenuChange}
          onNewRequestClick={handleNewRequestClick}
        />
        <main className={styles.mainContent}>{renderContent()}</main>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default MainComponent;
