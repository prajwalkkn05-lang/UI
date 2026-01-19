import axiosInstance from "../utils/axios";

export const fetchNotifications = async () => {
  return axiosInstance.get("/api/notifications/my");
};
