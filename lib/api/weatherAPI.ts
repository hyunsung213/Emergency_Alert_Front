import apiClient from "./interfaces/apiClient";

export interface WeatherItem {
  baseDate: string; // YYYYMMDD
  baseTime: string; // HHMM
  category: string; // 예: TMP, UUU, VVV, VEC 등
  fcstDate: string; // YYYYMMDD
  fcstTime: string; // HHMM
  fcstValue: string; // 예: 15, -0.6, 3.4 등
  nx: number;
  ny: number;
}

export interface WeatherResponse {
  response: {
    header: {
      resultCode: string;
      resultMsg: string;
    };
    body: {
      dataType: string;
      items: {
        item: WeatherItem[];
      };
    };
  };
}

interface WeatherParams {
  pageNo?: number;
  numOfRows?: number;
  dataType?: "XML" | "JSON";
  base_date: string;
  base_time: string;
  nx: number;
  ny: number;
}

export async function getWeatherData(params: WeatherParams) {
  const data = await apiClient.get<WeatherItem[]>("/weather", {
    params: {
      ...params,
    },
  });

  return data;
}
