import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
          borderRadius: 8,
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.5 6.5C4.5 5.12 5.62 4 7 4H17C18.38 4 19.5 5.12 19.5 6.5V14.5C19.5 15.88 18.38 17 17 17H10.2L5.8 19.8C5.15 20.21 4.5 19.74 4.5 18.97V6.5Z" />
          <path d="M7.5 10.75H9.4L10.8 8L12.9 13.5L14.4 9.75L15.4 10.75H16.8" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
