import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

const backlogStatusOptions = [
  'Not Yet Started',
  'Currently Playing',
  'Finished',
];

const AddToLibraryModal = ({
  game,
  open,
  onClose,
  selectedPlatform,
  onSelectedPlatformChange,
  selectedStatus,
  onSelectedStatusChange,
  onAddToLibrary,
  isAddingToLibrary,
  addToLibraryError,
}) => {
  const platformOptions = Array.isArray(game?.platformDetails) && game.platformDetails.length > 0
    ? game.platformDetails
    : (Array.isArray(game?.platforms) ? game.platforms.map((platform) => ({ name: platform })) : []);

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={onClose}
      aria-labelledby="add-to-library-title"
      PaperProps={{
        sx: (theme) => ({
          borderRadius: 5,
          backgroundColor: theme.palette.background.default,
          backgroundImage:
            theme.palette.mode === 'light'
              ? 'linear-gradient(rgba(167, 148, 242, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(130, 102, 237, 0.08) 1px, transparent 1px), radial-gradient(circle at top, rgba(255,255,255,0.97), rgba(246,241,228,0.94) 52%, rgba(237,228,255,0.74) 100%)'
              : 'linear-gradient(rgba(115, 87, 218, 0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(115, 87, 218, 0.10) 1px, transparent 1px), radial-gradient(circle at top, rgba(71,53,129,0.42), rgba(18,15,30,0.98) 62%)',
          backgroundSize: '32px 32px, 32px 32px, 100% 100%',
        }),
      }}
    >
      <DialogContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack spacing={2.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography id="add-to-library-title" variant="h5" sx={{ fontWeight: 800 }}>
                Add to library
              </Typography>
              <Typography color="text.secondary">
                {game?.title || 'Choose a game'}
              </Typography>
            </Box>
            <IconButton aria-label="Close add to library modal" onClick={onClose}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          <TextField
            select
            fullWidth
            label="Platform"
            value={selectedPlatform}
            onChange={(event) => onSelectedPlatformChange(event.target.value)}
            helperText={
              platformOptions.length > 0
                ? 'Choose the platform you are playing on.'
                : 'No platform data is available for this game yet.'
            }
          >
            {platformOptions.length > 0 ? (
              platformOptions.map((platform) => (
                <MenuItem key={platform.name} value={platform.name}>
                  {platform.name}
                </MenuItem>
              ))
            ) : (
              <MenuItem value="" disabled>
                Platform unavailable
              </MenuItem>
            )}
          </TextField>

          <TextField
            select
            fullWidth
            label="Status"
            value={selectedStatus}
            onChange={(event) => onSelectedStatusChange(event.target.value)}
          >
            {backlogStatusOptions.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </TextField>

          {addToLibraryError ? (
            <Alert severity="error" sx={{ alignItems: 'center' }}>
              {addToLibraryError}
            </Alert>
          ) : null}

          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddRoundedIcon />}
            onClick={onAddToLibrary}
            disabled={isAddingToLibrary || !selectedPlatform}
            sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
          >
            {isAddingToLibrary ? 'Adding...' : 'Add to library'}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default AddToLibraryModal;
