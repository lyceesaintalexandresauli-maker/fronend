const LIAISON_APP_URL = "https://tvet-liaison-client.onrender.com/";

export default function AipLiaisonRedirect() {
  return (
    <main
      aria-label="AIP Liaison"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        background: "#0b111c",
      }}
    >
      <iframe
        src={LIAISON_APP_URL}
        title="AIP Liaison"
        allow="clipboard-read; clipboard-write"
        allowFullScreen
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          border: 0,
        }}
      />
    </main>
  );
}
