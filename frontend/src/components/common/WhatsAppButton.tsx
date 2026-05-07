const NUMBERS = [
  { label: "Pooja Singla", phone: "918699409973" },
  { label: "Keshav Singla", phone: "917087056330" },
];

export default function WhatsAppButton() {

  // useEffect(() => {
  //   // 👤 Get saved name (if exists)
  //   // const name = localStorage.getItem("user_name") || "";
  //   // setUserName(name);

  //   // 🌐 Get current page path
  //   // const path = window.location.pathname;
  //   // setPage(path);
  // }, []);

  // 🧠 Dynamic message builder
  const getMessage = () => {
    let msg = "Hi, I'm interested in a solar consultation from Ratandeep Traders.";

    // if (userName) {
    //   msg = `Hi, this is ${userName}. I'm interested in a solar consultation from Ratandeep Traders.`;
    // }

    // if (page) {
    //   msg += ` (Page: ${page})`;
    // }

    return encodeURIComponent(msg);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 group flex flex-col items-end">

      {/* Tooltip */}
      <div className="mb-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
        <div className="rounded-lg bg-black text-white text-xs px-3 py-1 shadow-lg">
          Chat with us
        </div>
      </div>

      {/* Popup */}
      <div className="mb-3 flex flex-col gap-2 rounded-2xl bg-white/90 backdrop-blur-md p-3 shadow-[0_8px_30px_rgba(0,0,0,0.2)] 
      opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 
      pointer-events-none group-hover:pointer-events-auto transition-all duration-200">

        {NUMBERS.map((item, index) => (
          <a
            key={index}
            href={`https://wa.me/${item.phone}?text=${getMessage()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-4 rounded-xl px-4 py-2 text-sm hover:bg-gray-100 transition"
          >
            <span>{item.label}</span>

            <span className="flex items-center gap-1 text-xs text-gray-500">
              <span className="h-2 w-2 rounded-full bg-green-500"></span>
              Online
            </span>
          </a>
        ))}
      </div>

      {/* Button */}
      <div className="relative">
        <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping"></span>

        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="relative flex h-14 w-14 items-center justify-center rounded-full 
          shadow-[0_8px_20px_rgba(0,0,0,0.25)] 
          transition-all hover:scale-110 hover:shadow-2xl"
          style={{ backgroundColor: "#25D366", color: "#fff" }}
        >
          <svg viewBox="0 0 32 32" fill="currentColor" className="h-7 w-7">
            <path d="M16 .396C7.163.396 0 7.56 0 16.396c0 2.884.753 5.593 2.065 7.94L0 32l7.86-2.06A15.92 15.92 0 0016 32c8.837 0 16-7.163 16-16S24.837.396 16 .396zm0 29.064c-2.56 0-5.03-.68-7.18-1.96l-.51-.3-4.67 1.22 1.24-4.55-.33-.53A13.94 13.94 0 012.06 16c0-7.7 6.26-13.94 13.94-13.94 7.7 0 13.94 6.24 13.94 13.94S23.7 29.46 16 29.46zm7.7-10.56c-.42-.21-2.48-1.22-2.87-1.36-.38-.14-.66-.21-.94.21-.28.42-1.08 1.36-1.32 1.64-.24.28-.49.31-.91.1-.42-.21-1.77-.65-3.37-2.06-1.24-1.1-2.08-2.45-2.32-2.87-.24-.42-.03-.65.18-.86.18-.18.42-.49.63-.73.21-.24.28-.42.42-.7.14-.28.07-.52-.03-.73-.1-.21-.94-2.27-1.29-3.11-.34-.82-.68-.71-.94-.72h-.8c-.28 0-.73.1-1.11.52-.38.42-1.45 1.42-1.45 3.46 0 2.04 1.49 4.01 1.7 4.29.21.28 2.94 4.49 7.12 6.29.99.43 1.76.69 2.36.88.99.31 1.89.27 2.6.16.79-.12 2.48-1.01 2.83-1.99.35-.98.35-1.82.24-1.99-.1-.17-.38-.28-.8-.49z" />
          </svg>
        </a>
      </div>
    </div>
  );
}