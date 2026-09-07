import { useCallback, useEffect, useMemo, useState } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

const API_URL = import.meta.env.VITE_API_URL;
const emptyForm = { name: '', category: '', price: '', amount: '' };

function EmptyInventory() {
  return (
    <div className='empty-state'>
      <div className='empty-icon'>
        <Inventory2OutlinedIcon />
      </div>
      <strong>No items yet</strong>
      <span>Add your first item to start tracking inventory.</span>
    </div>
  );
}

export default function Item() {
  const [items, setItems] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadItems = useCallback(async () => {
    try {
      const fetchResult = await fetch(`${API_URL}/api/item`, { credentials: 'include' });

      if (!fetchResult.ok) throw new Error('Unable to load inventory');

      const data = await fetchResult.json();
      setItems(data.itemList ?? []);
      setLoadError(false);
    } catch {
      setLoadError(true);
      setFeedback({ severity: 'error', message: 'Could not connect to the inventory service.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const request = window.setTimeout(loadItems, 0);
    return () => window.clearTimeout(request);
  }, [loadItems]);

  const summary = useMemo(() => {
    const units = items.reduce((total, item) => total + (Number(item.amount) || 0), 0);
    const categories = new Set(items.map((item) => item.category).filter(Boolean)).size;

    return { items: items.length, units, categories };
  }, [items]);

  const onItemDelete = useCallback(async (rowId) => {
    try {
      const deleteItemResult = await fetch(`${API_URL}/api/item/${rowId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!deleteItemResult.ok) throw new Error('Unable to delete item');

      setItems((current) => current.filter((item) => item._id !== rowId));
      setFeedback({ severity: 'success', message: 'Item removed from inventory.' });
    } catch {
      setFeedback({ severity: 'error', message: 'The item could not be removed.' });
    }
  }, []);

  const cols = useMemo(
    () => [
      {
        field: 'name',
        headerName: 'Item',
        flex: 1.6,
        minWidth: 180,
        renderCell: ({ value }) => (
          <div className='item-name-cell'>
            <span className='item-avatar'>{value?.charAt(0)?.toUpperCase() || 'I'}</span>
            <span>{value}</span>
          </div>
        )
      },
      {
        field: 'category',
        headerName: 'Category',
        flex: 1,
        minWidth: 145,
        renderCell: ({ value }) => (
          <Chip className='category-chip' label={value || 'Uncategorized'} size='small' />
        )
      },
      {
        field: 'price',
        headerName: 'Unit price',
        flex: 0.8,
        minWidth: 120,
        align: 'right',
        headerAlign: 'right',
        valueFormatter: (value) => Number(value || 0).toLocaleString()
      },
      {
        field: 'amount',
        headerName: 'In stock',
        flex: 0.7,
        minWidth: 110,
        align: 'right',
        headerAlign: 'right',
        valueFormatter: (value) => Number(value || 0).toLocaleString()
      },
      {
        field: 'actions',
        headerName: '',
        sortable: false,
        filterable: false,
        width: 72,
        align: 'center',
        renderCell: ({ row }) => (
          <Tooltip title={`Remove ${row.name}`}>
            <IconButton
              className='delete-button'
              aria-label={`Remove ${row.name}`}
              size='small'
              onClick={() => onItemDelete(row._id)}
            >
              <DeleteOutlineRoundedIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        )
      }
    ],
    [onItemDelete]
  );

  const closeDialog = () => {
    if (saving) return;
    setForm(emptyForm);
    setOpenDialog(false);
  };

  const onFieldChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const retryLoad = () => {
    setLoading(true);
    setLoadError(false);
    loadItems();
  };

  const formIsValid = Boolean(
    form.name.trim() &&
      form.category &&
      Number(form.price) >= 0 &&
      Number(form.amount) >= 0 &&
      form.price !== '' &&
      form.amount !== ''
  );

  const onAddItem = async () => {
    if (!formIsValid) return;
    setSaving(true);

    try {
      const addItemResult = await fetch(`${API_URL}/api/item`, {
        body: JSON.stringify(form),
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST'
      });

      if (!addItemResult.ok) throw new Error('Unable to add item');

      await loadItems();
      setForm(emptyForm);
      setOpenDialog(false);
      setFeedback({ severity: 'success', message: `${form.name} was added to inventory.` });
    } catch {
      setFeedback({ severity: 'error', message: 'The item could not be added. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className='page-heading'>
        <div>
          <Typography component='h1' variant='h4'>Inventory</Typography>
          <Typography className='page-description'>
            Keep an eye on what you have and what needs attention.
          </Typography>
        </div>
        <Button variant='contained' startIcon={<AddRoundedIcon />} onClick={() => setOpenDialog(true)}>
          Add item
        </Button>
      </section>

      <section className='summary-grid' aria-label='Inventory summary'>
        <article className='summary-card summary-card-blue'>
          <span className='summary-icon'><Inventory2OutlinedIcon /></span>
          <div><span className='summary-label'>Products</span><strong>{summary.items.toLocaleString()}</strong></div>
        </article>
        <article className='summary-card summary-card-violet'>
          <span className='summary-icon'><LayersOutlinedIcon /></span>
          <div><span className='summary-label'>Units in stock</span><strong>{summary.units.toLocaleString()}</strong></div>
        </article>
        <article className='summary-card summary-card-cyan'>
          <span className='summary-icon'><CategoryOutlinedIcon /></span>
          <div><span className='summary-label'>Categories</span><strong>{summary.categories.toLocaleString()}</strong></div>
        </article>
      </section>

      <section className='inventory-panel'>
        <div className='panel-heading'>
          <div>
            <Typography component='h2' variant='h6'>All items</Typography>
            <span>{summary.items} {summary.items === 1 ? 'record' : 'records'}</span>
          </div>
        </div>

        {loadError ? (
          <Alert
            className='connection-alert'
            severity='warning'
            action={<Button color='inherit' size='small' onClick={retryLoad}>Retry</Button>}
          >
            Inventory data is unavailable. Make sure the backend service is running.
          </Alert>
        ) : null}

        <div className='data-grid-wrap'>
          <DataGrid
            rows={items}
            columns={cols}
            getRowId={(row) => row._id}
            loading={loading}
            disableRowSelectionOnClick
            pageSizeOptions={[5, 10, 25]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            slots={{
              noRowsOverlay: EmptyInventory,
              loadingOverlay: () => (
                <div className='loading-state'>
                  <CircularProgress size={28} />
                  <span>Loading inventory…</span>
                </div>
              )
            }}
          />
        </div>
      </section>

      <Dialog open={openDialog} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle className='dialog-title'>
          <div>
            <Typography variant='h6'>Add a new item</Typography>
            <span>Enter the product details below.</span>
          </div>
          <IconButton aria-label='Close' onClick={closeDialog} disabled={saving}>
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent className='dialog-content'>
          <TextField required autoFocus fullWidth label='Item name' value={form.name} onChange={onFieldChange('name')} />
          <FormControl fullWidth required>
            <InputLabel id='label-item-category'>Category</InputLabel>
            <Select
              labelId='label-item-category'
              id='item-category'
              value={form.category}
              label='Category'
              onChange={onFieldChange('category')}
            >
              <MenuItem value='Appliance'>Appliance</MenuItem>
              <MenuItem value='Gadget'>Gadget</MenuItem>
              <MenuItem value='Headphone'>Headphone</MenuItem>
            </Select>
          </FormControl>
          <div className='form-row'>
            <TextField
              required fullWidth type='number' label='Unit price' value={form.price}
              onChange={onFieldChange('price')} slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
            />
            <TextField
              required fullWidth type='number' label='Amount' value={form.amount}
              onChange={onFieldChange('amount')} slotProps={{ htmlInput: { min: 0, step: 1 } }}
            />
          </div>
        </DialogContent>

        <DialogActions className='dialog-actions'>
          <Button color='inherit' onClick={closeDialog} disabled={saving}>Cancel</Button>
          <Button variant='contained' onClick={onAddItem} disabled={!formIsValid || saving}>
            {saving ? 'Adding…' : 'Add item'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(feedback)}
        autoHideDuration={4000}
        onClose={() => setFeedback(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {feedback ? (
          <Alert severity={feedback.severity} variant='filled' onClose={() => setFeedback(null)}>
            {feedback.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
