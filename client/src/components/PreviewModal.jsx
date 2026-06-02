import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';

const formatList = (items = []) => (items.length > 0 ? items.join(', ') : 'Not available yet');

const PreviewModal = ({
  game,
  open,
  onClose,
  onAddToBacklog,
  isAddingToBacklog,
  addToBacklogError,
  addToBacklogMessage,
}) => {
  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      aria-labelledby="game-preview-title"
      PaperProps={{
        sx: (theme) => ({
          backgroundColor: theme.palette.background.default,
          backgroundImage:
            theme.palette.mode === 'light'
              ? 'linear-gradient(rgba(167, 148, 242, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(130, 102, 237, 0.08) 1px, transparent 1px), radial-gradient(circle at top, rgba(255,255,255,0.97), rgba(246,241,228,0.94) 52%, rgba(237,228,255,0.74) 100%)'
              : 'linear-gradient(rgba(115, 87, 218, 0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(115, 87, 218, 0.10) 1px, transparent 1px), radial-gradient(circle at top, rgba(71,53,129,0.42), rgba(18,15,30,0.98) 62%)',
          backgroundSize: '32px 32px, 32px 32px, 100% 100%',
        }),
      }}
    >
      <DialogContent sx={{ p: 2 }}>
        <Stack spacing={2.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography id="game-preview-title" variant="h5" sx={{ fontWeight: 800 }}>
              Game Preview
            </Typography>
            <IconButton aria-label="Close game preview" onClick={onClose}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          {game ? (
            <>
              <Box
                sx={{
                  display: 'grid',
                  justifyItems: 'center',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={(theme) => ({
                    width: { xs: 180, sm: 220 },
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
                  <Typography sx={{ fontWeight: 700, mt: 0.5 }}>{formatList(game.genres)}</Typography>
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

              {addToBacklogMessage ? (
                <Typography color="success.main">{addToBacklogMessage}</Typography>
              ) : null}

              {addToBacklogError ? (
                <Typography color="error.light">{addToBacklogError}</Typography>
              ) : null}

              <Button
                variant="contained"
                color="secondary"
                startIcon={<AddRoundedIcon />}
                onClick={onAddToBacklog}
                disabled={isAddingToBacklog}
              >
                {isAddingToBacklog ? 'Adding...' : 'Add to backlog'}
              </Button>
            </>
          ) : (
            <Typography color="text.secondary">
              Choose a game result to preview its information.
            </Typography>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewModal;
