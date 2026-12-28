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
}

export type FreelancerMode = "ADD" | "VIEW" | "EDIT";
