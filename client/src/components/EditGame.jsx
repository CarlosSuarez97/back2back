import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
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

const formatList = (items = []) => (items.length > 0 ? items.join(', ') : 'Not available yet');

const EditGame = ({
  game,
  open,
  onClose,
  selectedPlatform,
  onSelectedPlatformChange,
  selectedStatus,
  onSelectedStatusChange,
  onSaveGame,
  onDeleteGame,
  isSavingGame,
  isDeletingGame,
  editGameError,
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
      aria-labelledby="edit-game-title"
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
              <Typography id="edit-game-title" variant="h5" sx={{ fontWeight: 800 }}>
                Edit game
              </Typography>
              <Typography color="text.secondary">
                {game?.title || 'Choose a game'}
              </Typography>
            </Box>
            <IconButton aria-label="Close edit game modal" onClick={onClose}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          {game ? (
            <Stack spacing={2}>
              <Box
                sx={{
                  display: 'grid',
                  justifyItems: 'center',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={(theme) => ({
                    width: { xs: 170, sm: 210 },
                    aspectRatio: '3 / 4',
                    borderRadius: 4,
                    overflow: 'hidden',
                    boxShadow:
                      theme.palette.mode === 'light'
                        ? '0 18px 40px rgba(70, 39, 131, 0.20)'
                        : '0 22px 48px rgba(0, 0, 0, 0.34)',
                    backgroundColor:
                      theme.palette.mode === 'light'
                        ? 'rgba(34, 27, 55, 0.08)'
                        : 'rgba(255, 255, 255, 0.10)',
                  })}
                >
                  {game.coverUrl ? (
                    <Box
                      component="img"
                      src={game.coverUrl}
                      alt={`${game.title} cover art`}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <Stack alignItems="center" justifyContent="center" sx={{ height: '100%', px: 1 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                        No boxart available
                      </Typography>
                    </Stack>
                  )}
                </Box>

                <Stack
                  spacing={0.75}
                  alignItems="center"
                  sx={{
                    width: '100%',
                    maxWidth: 520,
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    {game.title}
                  </Typography>
                  <Typography color="text.secondary">
                    {game.releaseYear ? `Released ${game.releaseYear}` : 'Release year unavailable'}
                  </Typography>
                </Stack>
              </Box>

              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Genres
                  </Typography>
                  <Typography sx={{ fontWeight: 700, mt: 0.5 }}>
                    {formatList(game.genres)}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Platforms
                  </Typography>
                  <Typography sx={{ fontWeight: 700, mt: 0.5 }}>
                    {formatList(game.platforms)}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Summary
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    {game.summary}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          ) : null}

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

          {editGameError ? (
            <Alert severity="error" sx={{ alignItems: 'center' }}>
              {editGameError}
            </Alert>
          ) : null}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<SaveRoundedIcon />}
              onClick={onSaveGame}
              disabled={isSavingGame || isDeletingGame || !selectedPlatform}
            >
              {isSavingGame ? 'Saving...' : 'Save changes'}
            </Button>

            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteRoundedIcon />}
              onClick={onDeleteGame}
              disabled={isSavingGame || isDeletingGame}
            >
              {isDeletingGame ? 'Deleting...' : 'Delete Game'}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default EditGame;
