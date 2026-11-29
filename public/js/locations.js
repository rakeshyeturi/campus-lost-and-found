// campus locations used by the search filter and the report form
export const blocks = {
  'AB-1': ['Room 101', 'Room 102', 'Room 103', 'Room 104', 'Library', 'Lab', 'AI Lab', 'Moot Court', 'Back side of AB-1'],
  'AB-2': ['Room 101', 'Room 201', 'Room 202', 'Room 203', 'Room 204', 'Room 205', 'Room 206', 'Room 207', 'Room 208',
           'Chemistry Lab', 'Library', 'Robotics Lab', 'Near Deans staff room']
};

// builds the <option> list. wholeBlock adds "All of AB-1" for searching
export function locationOptions(first, wholeBlock = false) {
  return `<option value="">${first}</option>` + Object.entries(blocks).map(([b, rooms]) =>
    `<optgroup label="${b}">` +
    (wholeBlock ? `<option value="${b}">All of ${b}</option>` : '') +
    rooms.map(r => `<option value="${b} - ${r}">${r}</option>`).join('') +
    '</optgroup>').join('');
}