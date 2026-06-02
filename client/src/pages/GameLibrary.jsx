import { useEffect, useState } from 'react';
import LibraryBooksRoundedIcon from '@mui/icons-material/LibraryBooksRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import {
  Box,
  Container,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

const backlogStatuses = {
  notStarted: 'Not Yet Started',
  playing: 'Currently Playing',
  finished: 'Finished',
};
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const pageBackground = (theme) => ({
  minHeight: '100vh',
  backgroundColor: theme.palette.background.default,
  backgroundImage:
    theme.palette.mode === 'light'
      ? 'linear-gradient(rgba(167, 148, 242, 0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(130, 102, 237, 0.10) 1px, transparent 1px), radial-gradient(circle at top, rgba(255,255,255,0.94), rgba(246,241,228,0.88) 48%, rgba(237,228,255,0.72) 100%)'
      : 'linear-gradient(rgba(115, 87, 218, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(115, 87, 218, 0.12) 1px, transparent 1px), radial-gradient(circle at top, rgba(71,53,129,0.45), rgba(18,15,30,0.96) 62%)',
  backgroundSize: '32px 32px, 32px 32px, 100% 100%',
});

const surfaceStyles = (theme) => ({
  border: `1px solid ${
    theme.palette.mode === 'light' ? 'rgba(34, 27, 55, 0.12)' : 'rgba(255, 255, 255, 0.08)'
  }`,
  boxShadow:
    theme.palette.mode === 'light'
      ? '0 20px 52px rgba(70, 39, 131, 0.12)'
      : '0 22px 60px rgba(5, 0, 20, 0.34)',
});

const getStatusTone = (status) => {
  if (status === backlogStatuses.finished) {
    return {
      background:
        'linear-gradient(135deg, rgba(67, 175, 116, 0.20), rgba(112, 209, 155, 0.28))',
      color: '#1d6a43',
    };
  }

  if (status === backlogStatuses.playing) {
    return {
      background:
        'linear-gradient(135deg, rgba(130, 102, 237, 0.18), rgba(167, 148, 242, 0.28))',
      color: '#4d31b2',
    };
  }

  return {
    background: 'linear-gradient(135deg, rgba(243, 179, 58, 0.22), rgba(255, 214, 133, 0.30))',
    color: '#8a5a00',
  };
};

const buildCoverGradient = (index) => {
  const gradients = [
    'linear-gradient(160deg, rgba(130, 102, 237, 0.96), rgba(83, 197, 219, 0.88))',
    'linear-gradient(160deg, rgba(255, 145, 77, 0.94), rgba(242, 96, 145, 0.88))',
    'linear-gradient(160deg, rgba(103, 175, 108, 0.94), rgba(65, 132, 175, 0.88))',
    'linear-gradient(160deg, rgba(69, 57, 121, 0.96), rgba(167, 148, 242, 0.88))',
  ];

  return gradients[index % gradients.length];
};

const GameLibrary = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [libraryGames, setLibraryGames] = useState([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);
  const [libraryError, setLibraryError] = useState('');

  useEffect(() => {
    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      setIsLoadingLibrary(false);
      setLibraryError('Please log in again to load your library.');
      return;
    }

    const loadLibraryGames = async () => {
      try {
        setIsLoadingLibrary(true);
        setLibraryError('');

        const response = await fetch(`${apiBaseUrl}/api/backlog`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const responseData = await response.json();

        if (!response.ok) {
          throw new Error(responseData.message || 'Unable to load your library.');
        }

        setLibraryGames(Array.isArray(responseData.games) ? responseData.games : []);
      } catch (error) {
        setLibraryGames([]);
        setLibraryError(error.message || 'Unable to load your library.');
      } finally {
        setIsLoadingLibrary(false);
      }
    };

    loadLibraryGames();
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredGames = [...libraryGames]
    .sort((firstGame, secondGame) => firstGame.title.localeCompare(secondGame.title))
    .filter((game) => {
      const matchesSearch =
        !normalizedQuery ||
        game.title.toLowerCase().includes(normalizedQuery) ||
        game.platforms.some((platform) => platform.toLowerCase().includes(normalizedQuery));
      const matchesStatus = statusFilter === 'all' || game.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  const hasLibraryGames = libraryGames.length > 0;

  return (
    <Box sx={pageBackground}>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, sm: 3.5, md: 4.5 } }}>
        <Stack spacing={{ xs: 2, sm: 2.5, md: 3 }}>
          <Paper
            elevation={0}
            sx={(theme) => ({
              ...surfaceStyles(theme),
              p: { xs: 2.25, sm: 2.75, md: 3.25 },
              borderRadius: 6,
              background:
                theme.palette.mode === 'light'
                  ? 'linear-gradient(160deg, rgba(255,255,255,0.92), rgba(245,236,255,0.86))'
                  : 'linear-gradient(160deg, rgba(43,35,68,0.95), rgba(22,18,36,0.92))',
            })}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: '15px',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                  background:
                    'linear-gradient(135deg, rgba(130, 102, 237, 0.98), rgba(167, 148, 242, 0.95))',
                }}
              >
                <LibraryBooksRoundedIcon />
              </Box>

              <Box>
                <Typography variant="h2">Games Library</Typography>
                <Typography color="text.secondary">
                  Search your backlog, filter by status, and scan saved titles in alphabetical
                  order.
                </Typography>
              </Box>
            </Stack>
          </Paper>

          <Paper
            elevation={0}
            sx={(theme) => ({
              ...surfaceStyles(theme),
              p: { xs: 2, sm: 2.5, md: 3 },
              borderRadius: 6,
            })}
          >
            <Stack spacing={2.5}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(220px, 0.8fr)' },
                  gap: 2,
                }}
              >
                <TextField
                  fullWidth
                  label="Search your library"
                  placeholder="Search by title or platform"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  select
                  fullWidth
                  label="Filter by status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <TuneRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                >
                  <MenuItem value="all">All statuses</MenuItem>
                  <MenuItem value={backlogStatuses.notStarted}>Not Yet Started</MenuItem>
                  <MenuItem value={backlogStatuses.playing}>Currently Playing</MenuItem>
                  <MenuItem value={backlogStatuses.finished}>Finished</MenuItem>
                </TextField>
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
              >
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Backlog collection
                </Typography>
                <Typography color="text.secondary">
                  {isLoadingLibrary
                    ? 'Loading...'
                    : `${filteredGames.length} ${filteredGames.length === 1 ? 'game' : 'games'} shown`}
                </Typography>
              </Stack>

              {isLoadingLibrary ? (
                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...surfaceStyles(theme),
                    p: { xs: 3, sm: 4 },
                    borderRadius: 5,
                    textAlign: 'center',
                    backgroundColor:
                      theme.palette.mode === 'light'
                        ? 'rgba(255, 255, 255, 0.58)'
                        : 'rgba(29, 24, 46, 0.62)',
                  })}
                >
                  <Typography color="text.secondary">Loading your library...</Typography>
                </Paper>
              ) : null}

              {!isLoadingLibrary && libraryError ? (
                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...surfaceStyles(theme),
                    p: { xs: 3, sm: 4 },
                    borderRadius: 5,
                    textAlign: 'center',
                    backgroundColor:
                      theme.palette.mode === 'light'
                        ? 'rgba(255, 255, 255, 0.58)'
                        : 'rgba(29, 24, 46, 0.62)',
                  })}
                >
                  <Typography color="error.light">{libraryError}</Typography>
                </Paper>
              ) : null}

              {!isLoadingLibrary && !libraryError && !hasLibraryGames ? (
                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...surfaceStyles(theme),
                    p: { xs: 3, sm: 4 },
                    borderRadius: 5,
                    textAlign: 'center',
                    backgroundColor:
                      theme.palette.mode === 'light'
                        ? 'rgba(255, 255, 255, 0.58)'
                        : 'rgba(29, 24, 46, 0.62)',
                  })}
                >
                  <Stack spacing={1.25} alignItems="center">
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: '18px',
                        display: 'grid',
                        placeItems: 'center',
                        color: '#fff',
                        background:
                          'linear-gradient(135deg, rgba(130, 102, 237, 0.98), rgba(167, 148, 242, 0.95))',
                      }}
                    >
                      <SportsEsportsRoundedIcon />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Your games will show up here
                    </Typography>
                  </Stack>
                </Paper>
              ) : null}

              {!isLoadingLibrary && !libraryError && hasLibraryGames && filteredGames.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...surfaceStyles(theme),
                    p: { xs: 3, sm: 4 },
                    borderRadius: 5,
                    textAlign: 'center',
                    backgroundColor:
                      theme.palette.mode === 'light'
                        ? 'rgba(255, 255, 255, 0.58)'
                        : 'rgba(29, 24, 46, 0.62)',
                  })}
                >
                  <Stack spacing={1.25} alignItems="center">
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: '18px',
                        display: 'grid',
                        placeItems: 'center',
                        color: '#fff',
                        background:
                          'linear-gradient(135deg, rgba(130, 102, 237, 0.98), rgba(167, 148, 242, 0.95))',
                      }}
                    >
                      <SportsEsportsRoundedIcon />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      No games match these filters
                    </Typography>
                    <Typography color="text.secondary">
                      Try a different title, platform, or status to widen the results.
                    </Typography>
                  </Stack>
                </Paper>
              ) : null}

              {!isLoadingLibrary && !libraryError && filteredGames.length > 0 ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: 'repeat(2, minmax(0, 1fr))',
                      lg: 'repeat(3, minmax(0, 1fr))',
                    },
                    gap: 2,
                  }}
                >
                  {filteredGames.map((game, index) => {
                    const statusTone = getStatusTone(game.status);

                    return (
                      <Paper
                        key={game.libraryGameId}
                        elevation={0}
                        sx={(theme) => ({
                          ...surfaceStyles(theme),
                          p: 1.5,
                          borderRadius: 5,
                          overflow: 'hidden',
                        })}
                      >
                        <Stack spacing={1.5}>
                          <Box
                            sx={{
                              position: 'relative',
                              minHeight: 190,
                              borderRadius: 4,
                              p: 2,
                              display: 'flex',
                              alignItems: 'flex-end',
                              background: buildCoverGradient(index),
                              color: '#fff',
                            }}
                          >
                            <Box
                              sx={{
                                position: 'absolute',
                                top: 14,
                                left: 14,
                                px: 1.1,
                                py: 0.45,
                                borderRadius: 999,
                                backdropFilter: 'blur(10px)',
                                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                              }}
                            >
                              <Typography variant="caption" sx={{ fontWeight: 800, color: '#fff' }}>
                                {game.releaseYear || 'TBA'}
                              </Typography>
                            </Box>

                            <Typography
                              variant="h4"
                              sx={{
                                maxWidth: '80%',
                                fontWeight: 800,
                                lineHeight: 1.05,
                                textShadow: '0 8px 24px rgba(15, 9, 29, 0.32)',
                              }}
                            >
                              {game.title}
                            </Typography>
                          </Box>

                          <Stack spacing={1}>
                            <Box
                              sx={{
                                alignSelf: 'flex-start',
                                px: 1.2,
                                py: 0.5,
                                borderRadius: 999,
                                background: statusTone.background,
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 800, color: statusTone.color }}
                              >
                                {game.status}
                              </Typography>
                            </Box>

                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                {game.title}
                              </Typography>
                              <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
                                {game.platforms.join(' | ')}
                              </Typography>
                            </Box>
                          </Stack>
                        </Stack>
                      </Paper>
                    );
                  })}
                </Box>
              ) : null}
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
};

export default GameLibrary;
