const calculatePopularity = (bookings = 0, rating = 0, views = 0) => {
  const b = Number(bookings);
  const r = Number(rating);
  const v = Number(views);
  
  return (b * 2) + r + v;
};

export default calculatePopularity;