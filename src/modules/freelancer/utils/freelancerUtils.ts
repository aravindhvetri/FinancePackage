import { FREELANCER_ID_PREFIX } from "../entities/constants";

// Generates the next freelancer ID from the latest freelancer record.
export const buildFreelancerId = (freelancerList: any[]): string => {
  if (!freelancerList.length) return `${FREELANCER_ID_PREFIX}001`;

  const lastFreelancer = freelancerList
    .filter((v) => v.FreelancerID)
    .sort((a, b) => b.ID - a.ID)[0];

  if (!lastFreelancer?.FreelancerID) return `${FREELANCER_ID_PREFIX}001`;

  const lastNumber = parseInt(lastFreelancer.FreelancerID.substring(3), 10);
  return `${FREELANCER_ID_PREFIX}${String(lastNumber + 1).padStart(3, "0")}`;
};
