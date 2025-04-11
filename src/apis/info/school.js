import { request } from "@/utils/request";

export function getSchoolList() {
  return request({
    url: "/school/detail/all",
    method: "GET",
  });
}
