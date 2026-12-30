import { useState } from "react";
import { useToastNotifier } from "../../../../context/ToastContext";
import { IAddSubCategoryProps } from "../../entities/types";
import {
  addNewCategory,
  addNewSubCategory,
  fetchMainCategories,
} from "../../services/DashboardServices";

interface IUseAddSubCategoryReturn {
  subCategoryNames: string[];
  isSaving: boolean;
  updateName: (index: number, value: string) => void;
  addRow: () => void;
  removeRow: (index: number) => void;
  handleSubmit: () => Promise<void>;
}

// Finds the main category in SharePoint or creates it when missing.
const ensureMainCategory = async (categoryName: string): Promise<number> => {
  const { data, error } = await fetchMainCategories();
  if (error || !data) throw error ?? new Error("Failed to load categories");

  const existing = data.find((item) => item.MainCategory === categoryName);
  if (existing) return existing.Id;

  const created = await addNewCategory({ MainCategory: categoryName });
  const createdId = created.data?.data?.ID ?? created.data?.data?.Id;
  if (created.error || !createdId) {
    throw created.error ?? new Error("Failed to create category");
  }
  return createdId;
};

// Data and state layer for the Add Sub Category popup.
const useAddSubCategory = ({
  categoryName,
  existingSubCategories,
  onClose,
  onSaved,
}: IAddSubCategoryProps): IUseAddSubCategoryReturn => {
  const toast = useToastNotifier();
  const [subCategoryNames, setSubCategoryNames] = useState<string[]>([""]);
  const [isSaving, setIsSaving] = useState(false);

  const updateName = (index: number, value: string): void => {
    setSubCategoryNames((names) =>
      names.map((name, i) => (i === index ? value : name)),
    );
  };

  const addRow = (): void => {
    setSubCategoryNames((names) => [...names, ""]);
  };

  const removeRow = (index: number): void => {
    setSubCategoryNames((names) => names.filter((_, i) => i !== index));
  };

  const handleSubmit = async (): Promise<void> => {
    if (isSaving) return;

    const names = subCategoryNames.map((name) => name.trim()).filter(Boolean);
    if (!names.length) {
      toast.warn("Please enter a sub category");
      return;
    }

    const seen = new Set(
      existingSubCategories.map((item) => item.Name?.trim().toLowerCase()),
    );
    for (const name of names) {
      const key = name.toLowerCase();
      if (seen.has(key)) {
        toast.warn(`Sub category "${name}" already exists`);
        return;
      }
      seen.add(key);
    }

    setIsSaving(true);
    const saved: string[] = [];
    try {
      const mainCategoryId = await ensureMainCategory(categoryName);

      for (const name of names) {
        const result = await addNewSubCategory({
          Subcategory: name,
          MaincategoryId: mainCategoryId,
        });
        if (result.error) throw result.error;
        saved.push(name);
      }

      await onSaved();
      toast.success("Sub category added successfully");
      onClose();
    } catch (error) {
      console.error(error);
      if (saved.length) {
        setSubCategoryNames(names.filter((name) => !saved.includes(name)));
        await onSaved();
      }
      toast.error("Failed to add sub category");
      setIsSaving(false);
    }
  };

  return { subCategoryNames, isSaving, updateName, addRow, removeRow, handleSubmit };
};

export default useAddSubCategory;
