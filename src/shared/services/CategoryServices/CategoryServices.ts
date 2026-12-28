import { IMainCategoryData, ISubCategoryData } from "../../../types/Types";
import SPServices from "../SPServices/SPServices";
import { constants } from "../../../config/constants";

export const fetchMainCategories = async () => {
  try {
    const result = await SPServices.SPReadItems<IMainCategoryData>({
      Listname: constants.ListName.RequestForMainCategory,
      Select: "Id,MainCategory",
      Topcount: 5000,
      Orderby: "ID",
      Orderbydecorasc: false,
    });

    return {
      data: result,
    };
  } catch (error) {
    console.error("Error fetching payment requests:", error);
    return {
      error: error,
    };
  }
};

export const fetchSubCategories = async () => {
  try {
    const result = await SPServices.SPReadItems<ISubCategoryData>({
      Listname: constants.ListName.RequestForSubcategory,
      Select: "*,Author/EMail,Author/Title,Author/Id,Maincategory/Id,Maincategory/MainCategory",
      Expand: "Author,Maincategory",
      Topcount: 5000,
      Orderby: "ID",
      Orderbydecorasc: false,
    });

    return {
      data: result,
    };
  } catch (error) {
    console.error("Error fetching payment requests:", error);
    return {
      error: error,
    };
  }
};