import * as React from "react";
import styles from "./AddSubCategory.module.scss";
import CustomButton from "../../../../../shared/components/CustomButton/CustomButton";
import CustomInput from "../../../../../shared/components/CustomInput/CustomInput";
import useAddSubCategory from "../../../hooks/addRequest/useAddSubCategory";
import { IAddSubCategoryProps } from "../../../entities/types";

// Popup for adding one or more sub categories under a category.
const AddSubCategory: React.FC<IAddSubCategoryProps> = (props) => {
  const { categoryName, onClose } = props;
  const {
    subCategoryNames,
    isSaving,
    updateName,
    addRow,
    removeRow,
    handleSubmit,
  } = useAddSubCategory(props);

  return (
    <div className={styles.overlay}>
      <div className={styles.box}>
        <div className={styles.header}>Add Sub Category</div>

        <div className={styles.category}>
          <span className={styles.label}>Category</span>
          <span className={styles.categoryName}>{categoryName}</span>
        </div>

        <span className={`${styles.label} ${styles.required}`}>
          Sub Category
        </span>
        <div className={styles.rows}>
          {subCategoryNames.map((name, index) => (
            <div className={styles.row} key={index}>
              <CustomInput
                id={`newSubCategory-${index}`}
                value={name}
                onChange={(e) => updateName(index, e.target.value)}
                placeholder="Enter sub category"
                disabled={isSaving}
              />
              {subCategoryNames.length > 1 && (
                <button
                  type="button"
                  className={styles.removeButton}
                  aria-label="Remove sub category"
                  onClick={() => removeRow(index)}
                  disabled={isSaving}
                >
                  <i className="fa-solid fa-xmark" />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className={styles.addMore}
          onClick={addRow}
          disabled={isSaving}
        >
          <i className="fa-solid fa-plus" /> Add more
        </button>

        <div className={styles.buttons}>
          <CustomButton
            label="Cancel"
            onClick={onClose}
            className={styles.cancelButton}
            disabled={isSaving}
          />
          <CustomButton
            label="Submit"
            onClick={() => {
              handleSubmit().catch(console.error);
            }}
            className={styles.submitButton}
            disabled={isSaving}
          />
        </div>
      </div>
    </div>
  );
};

export default AddSubCategory;
