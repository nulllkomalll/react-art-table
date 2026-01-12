import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';

import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

interface Artwork {
  id: number;
  title: string;
  place_of_origin: string | null;
  artist_display: string | null;
  inscriptions: string | null;
  date_start: number | null;
  date_end: number | null;
}

interface ApiResponse {
  data: Artwork[];
  pagination: {
    total: number;
    limit: number;
    current_page: number;
  };
}

function App() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const rowsPerPage = 10;

  const [selectedRowIds, setSelectedRowIds] = useState<Set<number>>(new Set());
  const [selectCount, setSelectCount] = useState(''); // for overlay input
  const overlayRef = useRef<OverlayPanel>(null);

  // Fetch artworks when page changes
  useEffect(() => {
    fetchArtworks(currentPage);
  }, [currentPage]);

  const fetchArtworks = async (page: number = 1) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.artic.edu/api/v1/artworks?page=${page}`
      );
      const json: ApiResponse = await response.json();
      setArtworks(json.data);

      // calculate total pages (API returns total count)
      const totalItems = json.pagination.total;
      setTotalPages(Math.ceil(totalItems / rowsPerPage));
    } catch (error) {
      console.error('Error fetching artworks', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle page change
  const onPageChange = (event: { first: number; rows: number }) => {
    const newPage = Math.floor(event.first / event.rows) + 1;
    setCurrentPage(newPage);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Artworks Table</h2>

      {loading && <p>Loading...</p>}

      <DataTable
        value={artworks}
        selection={artworks.filter((a) => selectedRowIds.has(a.id))}
        onSelectionChange={(e) => {
          const newSelectedIds = new Set(selectedRowIds);
          e.value.forEach((art: Artwork) => newSelectedIds.add(art.id));
          artworks.forEach((art) => {
            if (!e.value.includes(art) && newSelectedIds.has(art.id)) {
              newSelectedIds.delete(art.id);
            }
          });
          setSelectedRowIds(newSelectedIds);
        }}
        selectionMode="checkbox"
        tableStyle={{ minWidth: '50rem' }}
        paginator
        rows={rowsPerPage}
        totalRecords={totalPages * rowsPerPage}
        lazy
        first={(currentPage - 1) * rowsPerPage}
        onPage={onPageChange}
        loading={loading}
      >
        <Column selectionMode="multiple" style={{ width: '3em' }} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>

      {/* Custom Row Selection Overlay */}
      <button
        style={{ marginTop: '1rem' }}
        onClick={(e) => overlayRef.current?.toggle(e)}
      >
        Custom Select Rows
      </button>

      <OverlayPanel ref={overlayRef} showCloseIcon>
        <div style={{ padding: '1rem' }}>
          <label>Enter number of rows to select:</label>
          <input
            type="number"
            value={selectCount}
            onChange={(e) => setSelectCount(e.target.value)}
            style={{ width: '60px', marginLeft: '0.5rem' }}
          />
          <button
            style={{ marginLeft: '0.5rem' }}
            onClick={() => {
              const count = parseInt(selectCount);
              if (!count || count <= 0) {
                alert('Please enter a valid number');
                return;
              }

              const newSelectedIds = new Set(selectedRowIds);
              artworks.slice(0, count).forEach((art) =>
                newSelectedIds.add(art.id)
              );
              setSelectedRowIds(newSelectedIds);
              setSelectCount('');
              overlayRef.current?.hide();
            }}
          >
            Select
          </button>
        </div>
      </OverlayPanel>
    </div>
  );
}

export default App;
