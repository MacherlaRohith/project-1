const OrganizerBadge = ({ badge }) => {
  if (!badge) return null;

  return (
    <span style={{ color: "green", fontWeight: "bold" }}>
      ✔ {badge}
    </span>
  );
};

export default OrganizerBadge;
