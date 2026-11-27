/* =====================================================================
   APPOINTMENT FORM SETTINGS  (see README.md → "Connect the Google Form")
   Until GOOGLE_FORM_ID is filled in, the form still works: it opens
   WhatsApp with the patient's details typed in, sent to WHATSAPP_NUMBER.
   Once filled in, every booking is saved to your Google Form / Sheet.
   ===================================================================== */
window.SITE_CONFIG = {
  WHATSAPP_NUMBER: "919799907134",

  // The long ID between /d/e/ and /viewform in your form's link, e.g.
  // https://docs.google.com/forms/d/e/1FAIpQLSxxxxxxxx/viewform
  GOOGLE_FORM_ID: "",

  // entry.XXXXXXX numbers for each question (from "Get pre-filled link")
  GOOGLE_FORM_FIELDS: {
    name:    "entry.0000000001",
    phone:   "entry.0000000002",
    service: "entry.0000000003",
    date:    "entry.0000000004",
    message: "entry.0000000005"
  }
};
