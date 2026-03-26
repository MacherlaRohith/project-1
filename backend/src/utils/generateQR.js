import QRCode from "qrcode";

const generateQR = async (data) => {
  if (!data) {
    throw new Error("No data provided for QR generation");
  }

  try {
    const stringData = typeof data === "string" ? data : JSON.stringify(data);
    const qrCode = await QRCode.toDataURL(stringData);
    return qrCode;
  } catch (error) {
    // Logging the actual error helps you debug if it's a data size issue
    console.error("QR Generation Error:", error.message);
    throw new Error(`QR Code generation failed: ${error.message}`);
  }
};

export default generateQR;