import { IFreelancerData } from "../../../types/Types";

export interface IAddFreelancerProps {
  context: any;
  fetchFreelancersDetails: any;
  onAddNewFreelancerClick: () => void;
  onClose: () => void;
  mode: FreelancerMode;
  selectedFreelancer: IFreelancerData | null;
  setFreelancerMode: (mode: FreelancerMode) => void;
  freelancerData: IFreelancerData[];
  // Opened from Add New Request: no delete.
  openedFromRequest?: boolean;
  // False hides the edit icon. Shown by default.
  canEdit?: boolean;
}

export type FreelancerMode = "ADD" | "VIEW" | "EDIT";
