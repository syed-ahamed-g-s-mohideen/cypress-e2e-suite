const selectors = {
    body: 'tbody', // Everything under the headers
    rows: 'tbody tr', // Rows of the body
    cells: 'td', // Cells of a row
    headers: 'thead th', // Column headers
    // Class the header of the sorted column carries, by direction
    sorted: { ascending: 'headerSortDown', descending: 'headerSortUp' },
};

export default selectors;
