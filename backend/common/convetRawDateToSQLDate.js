function convertRawDateToSQLDate(customDateStr) {
  if (!customDateStr) return null;

  const [datePart, timePart] = customDateStr.split(" ");
  const [day, month, yearShort] = datePart.split("/");
  const [time, period] = timePart.includes(" ")
    ? timePart.split(" ")
    : [timePart, ""];

  const fullYear = `20${yearShort}`;

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const monthNum = (monthNames.indexOf(month) + 1).toString().padStart(2, "0");

  let [hours, minutes] = time.split(":");
  hours = parseInt(hours, 10);
  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  const hoursStr = hours.toString().padStart(2, "0");

  return `${fullYear}-${monthNum}-${day.padStart(
    2,
    "0"
  )} ${hoursStr}:${minutes}:00`;
}
module.exports = convertRawDateToSQLDate;
