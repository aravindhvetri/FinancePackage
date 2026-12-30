/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./Freelancer.module.scss";
import { ICommonPageProps, IFreelancerData } from "../../../../types/Types";
import CustomTable from "../../../../shared/components/CustomTable/CustomTable";
import CustomDialog from "../../../../shared/components/CustomDialog/CustomDialog";
import AddFreelancer from "../../components/AddFreelancer/AddFreelancer";
import GlobalLoader from "../../../../shared/components/GlobalLoader/GlobalLoader";
import CustomDropdown from "../../../../shared/components/CustomDropdown/CustomDropdown";
import useFreelancer from "../../hooks/useFreelancer";
import { getFreelancerTableColumns } from "../../components/FreelancerTableColumns";

// Freelancer page.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function Freelancer(props: ICommonPageProps) {
  const { context } = props;
  const state = useFreelancer(props);
  const {
    selectedTypeOfService,
    setSelectedTypeOfService,
    selectedActiceFreelancer,
    setSelectedActiceFreelancer,
    searchText,
    setSearchText,
    freelancerData,
    freelancerDataLoading,
    freelancerMode,
    setFreelancerMode,
    selectedFreelancer,
    setSelectedFreelancer,
    showFreelancerModal,
    setShowFreelancerModal,
    filteredFreelancerData,
    typeOfServiceOptions,
    fetchFreelancersDetails,
    onAddNewFreelancerClick,
  } = state;
  const { columns } = getFreelancerTableColumns(props, state);

  return (
    <div className={styles.container}>
      <section className={styles.freelancerHeader}>
        <h1 className={styles.pageTitle}>Freelancer</h1>
        <button
          type="button"
          className={styles.addFreelancerButton}
          onClick={onAddNewFreelancerClick}
        >
          <i className="fa-solid fa-plus" />
          <span>Add Freelancer</span>
        </button>
      </section>

      <section className={styles.freelancerPanel}>
        <div className={styles.filterRow}>
          <div className={styles.filterGroup}>
            <CustomDropdown
              label=""
              id="typeOfService"
              value={selectedTypeOfService}
              onChange={(e) => setSelectedTypeOfService(e.value)}
              options={typeOfServiceOptions}
              //placeholder="Select Type"
              className={styles.filterDropdownFreelancer}
            />

            <CustomDropdown
              label=""
              id="status"
              value={selectedActiceFreelancer}
              onChange={(e) => setSelectedActiceFreelancer(e.value)}
              options={[
                { label: "Active", value: "Active" },
                { label: "Inactive", value: "Inactive" },
              ]}
              className={styles.filterDropdownFreelancer}
            />
          </div>

          <div className={styles.filterActions}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Search..."
                className={styles.searchInput}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <i className="fa-solid fa-magnifying-glass" />
            </div>
            <button
              type="button"
              className={styles.filterResetBtn}
              onClick={() => {
                setSelectedTypeOfService("All");
                setSelectedActiceFreelancer("Active");
                setSearchText("");
                fetchFreelancersDetails();
              }}
              aria-label="Reset filters and refresh freelancers"
            >
              <i className="fa-solid fa-arrow-rotate-right" />
            </button>
          </div>
        </div>

        <div className={styles.content}>
          {freelancerDataLoading ? (
            <GlobalLoader
              className={styles.loaderWrapper}
              imageClassName={styles.loaderImage}
            />
          ) : (
            <CustomTable
              value={filteredFreelancerData}
              dataKey={"Id"}
              loading={freelancerDataLoading}
              paginator
              rows={10}
              emptyMessage="No data available"
              onRowClick={(e) => {
                setSelectedFreelancer(e.data as IFreelancerData);
                setFreelancerMode("VIEW");
                setShowFreelancerModal(true);
              }}
              columns={columns}
            />
          )}
        </div>
      </section>
      <CustomDialog
        title={
          freelancerMode === "VIEW"
            ? "View Freelancer"
            : freelancerMode === "EDIT"
              ? "Edit Freelancer"
              : "Add Freelancer"
        }
        visible={showFreelancerModal}
        onHide={() => setShowFreelancerModal(false)}
        size="lg"
        animate
      >
        <AddFreelancer
          context={context}
          mode={freelancerMode}
          onClose={() => setShowFreelancerModal(false)}
          onAddNewFreelancerClick={onAddNewFreelancerClick}
          fetchFreelancersDetails={fetchFreelancersDetails}
          selectedFreelancer={selectedFreelancer}
          setFreelancerMode={setFreelancerMode}
          freelancerData={freelancerData}
        />
      </CustomDialog>
    </div>
  );
}

export default Freelancer;
