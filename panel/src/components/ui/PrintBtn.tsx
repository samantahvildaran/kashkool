import { PrintIcon } from "./icons";

export default function PrintBtn() {
  const handlePrint = () => {
    const printStyle = document.createElement("style");
    printStyle.innerHTML = `
    @media print {
      body * {
        visibility: hidden;
      }
      .printable-area, .printable-area * {
        visibility: visible !important;
      }
      .printable-area {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        font-size: 12px;
        font-family: Arial, sans-serif;
      }
      .operations-column {
        display: none !important;
      }
      .printable-area * {
        overflow-wrap: break-word !important;
      }
      @page {
        size: A4;
        margin: 10mm;
      }
    }
  `;

    document.head.appendChild(printStyle);
    window.print();

    setTimeout(() => {
      document.head.removeChild(printStyle);
    }, 1000);
  };

  return (
    <button
      onClick={handlePrint}
      className="flex items-center gap-2 px-4 py-2 bg-[#a27a25] hover:bg-[#a27a25c1] duration-300 text-white rounded-md transition-colors"
    >
      پرینت
      <PrintIcon />
    </button>
  );
}
