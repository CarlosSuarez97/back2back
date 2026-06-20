import { useEffect, useMemo, useState } from 'react';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import LibraryBooksRoundedIcon from '@mui/icons-material/LibraryBooksRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import SortRoundedIcon from '@mui/icons-material/SortRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import {
  Alert,
  Box,
  Checkbox,
  Container,
  IconButton,
  InputAdornment,
  ListSubheader,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import EditGame from '../components/EditGame';

const backlogStatuses = {
  notStarted: 'Not Yet Started',
  playing: 'Currently Playing',
  finished: 'Finished',
};
const sortOptions = {
  alphabetical: 'alphabetical',
  recentlyAdded: 'recentlyAdded',
  releaseYear: 'releaseYear',
};
const filterGroups = {
  platform: 'platform',
  genre: 'genre',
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

const GameLibrary = ({ onSessionExpired }) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [searchQuery, setSearchQuery] = useState('');
  const [libraryFilters, setLibraryFilters] = useState([]);
  const [sortOption, setSortOption] = useState(sortOptions.alphabetical);
  const [carouselPage, setCarouselPage] = useState(0);
  const [carouselDirection, setCarouselDirection] = useState(1);
  const [libraryGames, setLibraryGames] = useState([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);
  const [libraryError, setLibraryError] = useState('');
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(backlogStatuses.notStarted);
  const [isSavingGame, setIsSavingGame] = useState(false);
  const [isDeletingGame, setIsDeletingGame] = useState(false);
  const [editGameError, setEditGameError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [isToastOpen, setIsToastOpen] = useState(false);

  const loadLibraryGames = async () => {
    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      onSessionExpired?.();
      setIsLoadingLibrary(false);
      setLibraryError('Please log in again to load your library.');
      return;
    }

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
        if (response.status === 401 || response.status === 403) {
          onSessionExpired?.();
          return;
        }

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

  useEffect(() => {
    loadLibraryGames();
  }, []);

  const gamesPerPage = isDesktop ? 4 : 1;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const platformFilterOptions = useMemo(
    () =>
      [
        ...new Set(
          libraryGames
            .map((game) => game.selectedPlatform || game.platforms?.[0])
            .filter(Boolean),
        ),
      ]
        .filter(Boolean)
        .sort((firstPlatform, secondPlatform) => firstPlatform.localeCompare(secondPlatform)),
    [libraryGames],
  );
  const genreFilterOptions = useMemo(
    () =>
      [...new Set(libraryGames.flatMap((game) => game.genres || []))]
        .filter(Boolean)
        .sort((firstGenre, secondGenre) => firstGenre.localeCompare(secondGenre)),
    [libraryGames],
  );
  const selectedPlatformFilters = libraryFilters
    .filter((filterValue) => filterValue.startsWith(`${filterGroups.platform}:`))
    .map((filterValue) => filterValue.replace(`${filterGroups.platform}:`, ''));
  const selectedGenreFilters = libraryFilters
    .filter((filterValue) => filterValue.startsWith(`${filterGroups.genre}:`))
    .map((filterValue) => filterValue.replace(`${filterGroups.genre}:`, ''));
  const filteredGames = [...libraryGames]
    .filter((game) => {
      const gamePlatforms = game.platforms || [];
      const gameGenres = game.genres || [];
      const matchesSearch =
        !normalizedQuery ||
        game.title.toLowerCase().includes(normalizedQuery) ||
        gamePlatforms.some((platform) => platform.toLowerCase().includes(normalizedQuery)) ||
        gameGenres.some((genre) => genre.toLowerCase().includes(normalizedQuery));
      const matchesPlatformFilter =
        selectedPlatformFilters.length === 0 ||
        selectedPlatformFilters.includes(game.selectedPlatform || gamePlatforms[0]);
      const matchesGenreFilter =
        selectedGenreFilters.length === 0 ||
        gameGenres.some((genre) => selectedGenreFilters.includes(genre));

      return matchesSearch && matchesPlatformFilter && matchesGenreFilter;
    })
    .sort((firstGame, secondGame) => {
      if (sortOption === sortOptions.recentlyAdded) {
        return (secondGame.libraryGameId || 0) - (firstGame.libraryGameId || 0);
      }

      if (sortOption === sortOptions.releaseYear) {
        return (secondGame.releaseYear || 0) - (firstGame.releaseYear || 0)
          || firstGame.title.localeCompare(secondGame.title);
      }

      return firstGame.title.localeCompare(secondGame.title);
    });
  const hasLibraryGames = libraryGames.length > 0;
  const totalCarouselPages = Math.max(1, Math.ceil(filteredGames.length / gamesPerPage));
  const visibleGames = filteredGames.slice(
    carouselPage * gamesPerPage,
    carouselPage * gamesPerPage + gamesPerPage,
  );

  useEffect(() => {
    setCarouselPage(0);
  }, [searchQuery, libraryFilters, sortOption, gamesPerPage]);

  useEffect(() => {
    setCarouselPage((currentPage) => Math.min(currentPage, totalCarouselPages - 1));
  }, [totalCarouselPages]);

  const handlePreviousCarouselPage = () => {
    setCarouselDirection(-1);
    setCarouselPage((currentPage) => Math.max(currentPage - 1, 0));
  };

  const handleNextCarouselPage = () => {
    setCarouselDirection(1);
    setCarouselPage((currentPage) => Math.min(currentPage + 1, totalCarouselPages - 1));
  };

  const handleLibraryFiltersChange = (event) => {
    const { value } = event.target;

    setLibraryFilters(typeof value === 'string' ? value.split(',') : value);
  };

  const handleOpenEditGame = (game) => {
    setSelectedGame(game);
    setSelectedPlatform(game.selectedPlatform || game.platforms?.[0] || '');
    setSelectedStatus(game.status || backlogStatuses.notStarted);
    setEditGameError('');
  };

  const handleCloseEditGame = () => {
    setSelectedGame(null);
    setEditGameError('');
  };

  const handleSaveGame = async () => {
    if (!selectedGame) {
      return;
    }

    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      onSessionExpired?.();
      setEditGameError('Please log in again to update this game.');
      return;
    }

    try {
      setIsSavingGame(true);
      setEditGameError('');

      const response = await fetch(`${apiBaseUrl}/api/backlog/${selectedGame.libraryGameId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          selectedPlatform,
          status: selectedStatus,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          onSessionExpired?.();
          return;
        }

        throw new Error(responseData.message || 'Unable to update this game.');
      }

      setLibraryGames((currentGames) =>
        currentGames.map((game) =>
          game.libraryGameId === responseData.game.libraryGameId ? responseData.game : game,
        ),
      );
      setToastMessage(responseData.message || 'Game updated.');
      setIsToastOpen(true);
      handleCloseEditGame();
    } catch (error) {
      setEditGameError(error.message || 'Unable to update this game.');
    } finally {
      setIsSavingGame(false);
    }
  };

  const handleDeleteGame = async () => {
    if (!selectedGame) {
      return;
    }

    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      onSessionExpired?.();
      setEditGameError('Please log in again to delete this game.');
      return;
    }

    try {
      setIsDeletingGame(true);
      setEditGameError('');

      const response = await fetch(`${apiBaseUrl}/api/backlog/${selectedGame.libraryGameId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          onSessionExpired?.();
          return;
        }

        throw new Error(responseData.message || 'Unable to delete this game.');
      }

      setLibraryGames((currentGames) =>
        currentGames.filter((game) => game.libraryGameId !== selectedGame.libraryGameId),
      );
      setToastMessage(responseData.message || 'Game deleted from your library.');
      setIsToastOpen(true);
      handleCloseEditGame();
    } catch (error) {
      setEditGameError(error.message || 'Unable to delete this game.');
    } finally {
      setIsDeletingGame(false);
    }
  };

  const handleCloseToast = (_, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setIsToastOpen(false);
  };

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
                  Search your backlog, filter by platform or genre, and scan saved titles in
                  alphabetical order.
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
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: 'minmax(0, 1.25fr) minmax(210px, 0.8fr) minmax(210px, 0.8fr)',
                  },
                  gap: 2,
                }}
              >
                <TextField
                  fullWidth
                  label="Search your library"
                  placeholder="Search by title, platform, or genre"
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
                  label="Filter by platform or genre"
                  value={libraryFilters}
                  onChange={handleLibraryFiltersChange}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <TuneRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  SelectProps={{
                    displayEmpty: true,
                    multiple: true,
                    renderValue: (selected) =>
                      selected.length === 0
                        ? 'All platforms and genres'
                        : selected
                            .map((filterValue) => filterValue.split(':').slice(1).join(':'))
                            .join(', '),
                  }}
                >
                  <ListSubheader>Systems / platforms</ListSubheader>
                  {platformFilterOptions.length > 0 ? (
                    platformFilterOptions.map((platform) => {
                      const filterValue = `${filterGroups.platform}:${platform}`;

                      return (
                        <MenuItem key={filterValue} value={filterValue}>
                          <Checkbox checked={libraryFilters.includes(filterValue)} />
                          {platform}
                        </MenuItem>
                      );
                    })
                  ) : (
                    <MenuItem disabled>No platforms available</MenuItem>
                  )}
                  <ListSubheader>Genres</ListSubheader>
                  {genreFilterOptions.length > 0 ? (
                    genreFilterOptions.map((genre) => {
                      const filterValue = `${filterGroups.genre}:${genre}`;

                      return (
                        <MenuItem key={filterValue} value={filterValue}>
                          <Checkbox checked={libraryFilters.includes(filterValue)} />
                          {genre}
                        </MenuItem>
                      );
                    })
                  ) : (
                    <MenuItem disabled>No genres available</MenuItem>
                  )}
                </TextField>

                <TextField
                  select
                  fullWidth
                  label="Sort by"
                  value={sortOption}
                  onChange={(event) => setSortOption(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SortRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                >
                  <MenuItem value={sortOptions.alphabetical}>Alphabetical</MenuItem>
                  <MenuItem value={sortOptions.recentlyAdded}>
                    Most recently added
                  </MenuItem>
                  <MenuItem value={sortOptions.releaseYear}>Release year</MenuItem>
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
                      Try a different title, platform, or genre to widen the results.
                    </Typography>
                  </Stack>
                </Paper>
              ) : null}

              {!isLoadingLibrary && !libraryError && filteredGames.length > 0 ? (
                <Stack spacing={2}>
                  <Stack
                    direction="row"
                    spacing={1.25}
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <IconButton
                      aria-label="Show previous games"
                      onClick={handlePreviousCarouselPage}
                      disabled={carouselPage === 0}
                      sx={(theme) => ({
                        width: 48,
                        height: 48,
                        border: `1px solid ${
                          theme.palette.mode === 'light'
                            ? 'rgba(34, 27, 55, 0.12)'
                            : 'rgba(255, 255, 255, 0.10)'
                        }`,
                        backgroundColor:
                          theme.palette.mode === 'light'
                            ? 'rgba(255, 255, 255, 0.68)'
                            : 'rgba(255, 255, 255, 0.08)',
                      })}
                    >
                      <ArrowBackIosNewRoundedIcon fontSize="small" />
                    </IconButton>

                    <Typography color="text.secondary" sx={{ fontWeight: 700 }}>
                      Page {carouselPage + 1} of {totalCarouselPages}
                    </Typography>

                    <IconButton
                      aria-label="Show next games"
                      onClick={handleNextCarouselPage}
                      disabled={carouselPage >= totalCarouselPages - 1}
                      sx={(theme) => ({
                        width: 48,
                        height: 48,
                        border: `1px solid ${
                          theme.palette.mode === 'light'
                            ? 'rgba(34, 27, 55, 0.12)'
                            : 'rgba(255, 255, 255, 0.10)'
                        }`,
                        backgroundColor:
                          theme.palette.mode === 'light'
                            ? 'rgba(255, 255, 255, 0.68)'
                            : 'rgba(255, 255, 255, 0.08)',
                      })}
                    >
                      <ArrowForwardIosRoundedIcon fontSize="small" />
                    </IconButton>
                  </Stack>

                  <Box sx={{ overflow: 'hidden', px: 0.5, mx: -0.5 }}>
                    <Box
                      key={`${carouselPage}-${gamesPerPage}`}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                          xs: '1fr',
                          md: 'repeat(4, minmax(0, 1fr))',
                        },
                        gap: 2,
                        alignItems: 'stretch',
                        animation:
                          carouselDirection > 0
                            ? 'slideInFromRight 260ms ease both'
                            : 'slideInFromLeft 260ms ease both',
                        '@keyframes slideInFromRight': {
                          from: {
                            opacity: 0,
                            transform: 'translateX(28px)',
                          },
                          to: {
                            opacity: 1,
                            transform: 'translateX(0)',
                          },
                        },
                        '@keyframes slideInFromLeft': {
                          from: {
                            opacity: 0,
                            transform: 'translateX(-28px)',
                          },
                          to: {
                            opacity: 1,
                            transform: 'translateX(0)',
                          },
                        },
                        '@media (prefers-reduced-motion: reduce)': {
                          animation: 'none',
                        },
                      }}
                    >
                      {visibleGames.map((game, index) => {
                        const statusTone = getStatusTone(game.status);
                        const platformName = game.selectedPlatform || game.platforms?.[0] || 'Platform unavailable';

                        return (
                          <Box
                            key={game.libraryGameId}
                            component="button"
                            type="button"
                            aria-label={`Edit ${game.title}`}
                            onClick={() => handleOpenEditGame(game)}
                            sx={(theme) => ({
                              ...surfaceStyles(theme),
                              width: '100%',
                              maxWidth: { xs: 360, md: 240 },
                              height: '100%',
                              justifySelf: 'center',
                              display: 'flex',
                              flexDirection: 'column',
                              p: 0.75,
                              borderRadius: 5,
                              overflow: 'hidden',
                              cursor: 'pointer',
                              color: 'text.primary',
                              backgroundColor:
                                theme.palette.mode === 'light'
                                  ? 'rgba(255, 252, 245, 0.82)'
                                  : 'rgba(29, 24, 46, 0.84)',
                              textAlign: 'left',
                              transition: 'transform 160ms ease, box-shadow 160ms ease',
                              '&:hover': {
                                transform: 'translateY(-3px)',
                                boxShadow:
                                  theme.palette.mode === 'light'
                                    ? '0 24px 58px rgba(70, 39, 131, 0.18)'
                                    : '0 26px 64px rgba(5, 0, 20, 0.44)',
                              },
                              '&:focus-visible': {
                                outline: `3px solid ${theme.palette.secondary.main}`,
                                outlineOffset: 3,
                              },
                            })}
                          >
                            <Stack spacing={1.25} sx={{ height: '100%' }}>
                              <Box
                                sx={{
                                  position: 'relative',
                                  aspectRatio: '3 / 4',
                                  borderRadius: 4,
                                  overflow: 'hidden',
                                  background: buildCoverGradient(index),
                                }}
                              >
                                {game.coverUrl ? (
                                  <Box
                                    component="img"
                                    src={game.coverUrl}
                                    alt={`${game.title} box art`}
                                    sx={{
                                      width: '100%',
                                      height: '100%',
                                      display: 'block',
                                      objectFit: 'cover',
                                    }}
                                  />
                                ) : (
                                  <Stack
                                    alignItems="center"
                                    justifyContent="center"
                                    sx={{
                                      height: '100%',
                                      p: 2,
                                      color: '#fff',
                                      textAlign: 'center',
                                    }}
                                  >
                                    <SportsEsportsRoundedIcon />
                                    <Typography variant="body2" sx={{ mt: 1, fontWeight: 800 }}>
                                      No boxart available
                                    </Typography>
                                  </Stack>
                                )}

                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: 12,
                                    left: 12,
                                    px: 1,
                                    py: 0.4,
                                    borderRadius: 999,
                                    backdropFilter: 'blur(10px)',
                                    backgroundColor: 'rgba(15, 9, 29, 0.48)',
                                  }}
                                >
                                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#fff' }}>
                                    {game.releaseYear || 'TBA'}
                                  </Typography>
                                </Box>
                              </Box>

                              <Stack spacing={1} alignItems="flex-start" sx={{ flexGrow: 1 }}>
                                <Box
                                  sx={{
                                    px: 1.2,
                                    py: 0.75,
                                    borderRadius: 999,
                                    background: statusTone.background,
                                  }}
                                >
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      fontSize: { xs: '0.875rem', md: '0.78rem' },
                                      fontWeight: 800,
                                      color: statusTone.color,
                                      lineHeight: 1.25,
                                    }}
                                  >
                                    {game.status}
                                  </Typography>
                                </Box>

                                <Box
                                  sx={(theme) => ({
                                    px: 1.2,
                                    py: 0.75,
                                    borderRadius: 999,
                                    backgroundColor:
                                      theme.palette.mode === 'light'
                                        ? 'rgba(34, 27, 55, 0.08)'
                                        : 'rgba(255, 255, 255, 0.12)',
                                    border: `1px solid ${
                                      theme.palette.mode === 'light'
                                        ? 'rgba(34, 27, 55, 0.10)'
                                        : 'rgba(255, 255, 255, 0.10)'
                                    }`,
                                    maxWidth: '100%',
                                  })}
                                >
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      color: 'text.secondary',
                                      display: '-webkit-box',
                                      fontSize: { xs: '0.875rem', md: '0.78rem' },
                                      fontWeight: 800,
                                      lineHeight: 1.25,
                                      overflow: 'hidden',
                                      WebkitBoxOrient: 'vertical',
                                      WebkitLineClamp: 2,
                                    }}
                                  >
                                    {platformName}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Stack>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                </Stack>
              ) : null}
            </Stack>
          </Paper>
        </Stack>
      </Container>

      <EditGame
        game={selectedGame}
        open={Boolean(selectedGame)}
        onClose={handleCloseEditGame}
        selectedPlatform={selectedPlatform}
        onSelectedPlatformChange={setSelectedPlatform}
        selectedStatus={selectedStatus}
        onSelectedStatusChange={setSelectedStatus}
        onSaveGame={handleSaveGame}
        onDeleteGame={handleDeleteGame}
        isSavingGame={isSavingGame}
        isDeletingGame={isDeletingGame}
        editGameError={editGameError}
      />

      <Snackbar
        open={isToastOpen}
        autoHideDuration={3500}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseToast}
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default GameLibrary;
