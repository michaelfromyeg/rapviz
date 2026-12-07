const isDevelopment = import.meta.env.DEV;

export const clientId = "9f19d3f83c3a493cadd7f4cf1ab8661d";
export const redirectUri = isDevelopment
  ? "http://127.0.0.1:3000/"
  : "https://rapviz.michaeldemar.co/";
export const scopes = ["user-read-currently-playing"];
