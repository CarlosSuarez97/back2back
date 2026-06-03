import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useEffect, useState } from 'react';
import AddToLibraryModal from '../components/AddToLibraryModal';
import PreviewModal from '../components/PreviewModal';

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

const sectionCardStyles = (theme) => ({
  ...surfaceStyles(theme),
  p: { xs: 2, sm: 2.5 },
  borderRadius: 5,
  backgroundColor:
    theme.palette.mode === 'light' ? 'rgba(255, 252, 245, 0.76)' : 'rgba(29, 24, 46, 0.76)',
});

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const searchDebounceMs = 350;
const searchPanelHeight = {
  md: 164,
};
const resultsViewportHeight = {
  xs: 540,
  md: 560,
};
const desktopColumnGap = 16;
const desktopPreviewHeight =
  searchPanelHeight.md + desktopColumnGap + resultsViewportHeight.md;

const SearchPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isAddToLibraryModalOpen, setIsAddToLibraryModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Not Yet Started');
  const [isAddingToLibrary, setIsAddingToLibrary] = useState(false);
  const [addToLibraryError, setAddToLibraryError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [isToastOpen, setIsToastOpen] = useState(false);

  useEffect(() => {
    const trimmedQuery = searchQuery.trim();

    if (!trimmedQuery) {
      setSearchResults([]);
      setSelectedGameId(null);
      setIsSearching(false);
      setSearchError('');
      setIsPreviewModalOpen(false);
      return undefined;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      const token = window.localStorage.getItem('back2back-token');

      try {
        setIsSearching(true);
        setSearchError('');

        const response = await fetch(
          `${apiBaseUrl}/api/games/search?query=${encodeURIComponent(trimmedQuery)}`,
          {
            signal: controller.signal,
            headers: token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {},
          },
        );

        const responseData = await response.json();

        if (!response.ok) {
          throw new Error(responseData.message || 'Unable to search for games right now.');
        }

        const nextResults = Array.isArray(responseData.results) ? responseData.results : [];

        setSearchResults(nextResults);
        setSelectedGameId((currentSelectedGameId) => {
          const matchingSelectedGame = nextResults.find(
            (game) => game.igdbGameId === currentSelectedGameId,
          );

          if (matchingSelectedGame) {
            return matchingSelectedGame.igdbGameId;
          }

          return nextResults[0]?.igdbGameId ?? null;
        });
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }

        setSearchResults([]);
        setSelectedGameId(null);
        setSearchError(error.message || 'Unable to search for games right now.');
        setIsPreviewModalOpen(false);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, searchDebounceMs);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  useEffect(() => {
    if (!isMobile) {
      setIsPreviewModalOpen(false);
    }
  }, [isMobile]);

  useEffect(() => {
    setSelectedPlatform(selectedGame?.platforms?.[0] || '');
    setSelectedStatus('Not Yet Started');
    setAddToLibraryError('');
  }, [selectedGameId]);

  const selectedGame =
    searchResults.find((game) => game.igdbGameId === selectedGameId) || null;

  const showIdleState = !searchQuery.trim();
  const showEmptyState =
    searchQuery.trim() && !isSearching && !searchError && searchResults.length === 0;

  const handleSelectGame = (gameId) => {
    setSelectedGameId(gameId);

    if (isMobile) {
      setIsPreviewModalOpen(true);
    }
  };

  const handleClosePreviewModal = () => {
    setIsPreviewModalOpen(false);
  };

  const handleOpenAddToLibraryModal = () => {
    if (!selectedGame) {
      return;
    }

    setIsPreviewModalOpen(false);
    setSelectedPlatform(selectedGame.platforms?.[0] || '');
    setSelectedStatus('Not Yet Started');
    setAddToLibraryError('');
    setIsAddToLibraryModalOpen(true);
  };

  const handleCloseAddToLibraryModal = () => {
    setIsAddToLibraryModalOpen(false);
  };

  const handleAddToLibrary = async () => {
    if (!selectedGame) {
      return;
    }

    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      setAddToLibraryError('Please log in again to add games to your library.');
      return;
    }

    try {
      setIsAddingToLibrary(true);
      setAddToLibraryError('');

      const response = await fetch(`${apiBaseUrl}/api/backlog`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: selectedGame.title,
          summary: selectedGame.summary,
          releaseYear: selectedGame.releaseYear,
          platforms: selectedGame.platformDetails?.length > 0
            ? selectedGame.platformDetails
            : selectedGame.platforms,
          selectedPlatform,
          genres: selectedGame.genres,
          coverUrl: selectedGame.coverUrl,
          status: selectedStatus,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Unable to add this game to your library.');
      }

      setToastMessage(responseData.message || 'Game added to your library.');
      setIsToastOpen(true);
      setIsAddToLibraryModalOpen(false);
    } catch (error) {
      setAddToLibraryError(error.message || 'Unable to add this game to your library.');
    } finally {
      setIsAddingToLibrary(false);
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
        <Paper
          elevation={0}
          sx={(theme) => ({
            ...surfaceStyles(theme),
            p: { xs: 2, sm: 2.5, md: 3 },
            borderRadius: 6,
            background:
              theme.palette.mode === 'light'
                ? 'linear-gradient(160deg, rgba(255,255,255,0.90), rgba(245,236,255,0.84))'
                : 'linear-gradient(160deg, rgba(43,35,68,0.95), rgba(22,18,36,0.92))',
          })}
        >
          <Stack spacing={{ xs: 2, md: 2.5 }}>
            <Box
              sx={{
                pb: { xs: 1.5, md: 2 },
                borderBottom: '1px dashed',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h2" gutterBottom>
                Find Games
              </Typography>
              <Typography color="text.secondary">
                Powered by Twitch's IGDB
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.05fr) minmax(320px, 0.95fr)' },
                gap: 2,
                alignItems: 'stretch',
              }}
            >
              <Stack spacing={2}>
                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...sectionCardStyles(theme),
                    minHeight: { md: searchPanelHeight.md },
                    maxHeight: { md: searchPanelHeight.md },
                  })}
                >
                  <Stack spacing={1.5}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Search
                    </Typography>
                    <TextField
                      variant="outlined"
                      fullWidth
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search by game title"
                      aria-label="Search by game title"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Box
                              component="span"
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                color: 'text.secondary',
                              }}
                            >
                              <SearchRoundedIcon fontSize="small" />
                            </Box>
                          </InputAdornment>
                        ),
                      }}
                    />
                    
                  </Stack>
                </Paper>

                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...sectionCardStyles(theme),
                    minHeight: resultsViewportHeight,
                    maxHeight: resultsViewportHeight,
                  })}
                >
                  <Stack spacing={1.5} sx={{ height: '100%' }}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Results
                    </Typography>

                    {isSearching ? (
                      <Stack
                        spacing={1.25}
                        alignItems="center"
                        justifyContent="center"
                        sx={{ flex: 1, minHeight: 220 }}
                      >
                        <CircularProgress size={28} color="secondary" />
                        <Typography color="text.secondary">
                          Searching IGDB for matching games...
                        </Typography>
                      </Stack>
                    ) : null}

                    {showIdleState ? (
                      <Stack justifyContent="center" sx={{ flex: 1, minHeight: 220 }}>
                        <Typography color="text.secondary">
                          Results will show up here
                        </Typography>
                      </Stack>
                    ) : null}

                    {searchError ? (
                      <Stack justifyContent="center" sx={{ flex: 1, minHeight: 220 }}>
                        <Typography color="error.light">{searchError}</Typography>
                      </Stack>
                    ) : null}

                    {showEmptyState ? (
                      <Stack justifyContent="center" sx={{ flex: 1, minHeight: 220 }}>
                        <Typography color="text.secondary">
                          No matching games were found for &quot;{searchQuery.trim()}&quot;.
                        </Typography>
                      </Stack>
                    ) : null}

                    {!isSearching && !searchError && searchResults.length > 0 ? (
                      <Stack
                        spacing={1.25}
                        sx={{
                          flex: 1,
                          minHeight: 0,
                          maxHeight: {
                            xs: 440,
                            md: 460,
                          },
                          overflowY: 'auto',
                          pr: 0.5,
                        }}
                      >
                        {searchResults.map((game) => {
                          const isSelected = game.igdbGameId === selectedGameId;

                          return (
                            <Box
                              key={game.igdbGameId}
                              component="button"
                              type="button"
                              onClick={() => handleSelectGame(game.igdbGameId)}
                              sx={(theme) => ({
                                width: '100%',
                                p: 1.5,
                                textAlign: 'left',
                                borderRadius: 4,
                                cursor: 'pointer',
                                border: `1px solid ${
                                  theme.palette.mode === 'light'
                                    ? 'rgba(34, 27, 55, 0.10)'
                                    : 'rgba(255, 255, 255, 0.10)'
                                }`,
                                backgroundColor: isSelected ? 'action.selected' : 'transparent',
                                color: 'text.primary',
                              })}
                            >
                              <Box
                                sx={{
                                  display: 'grid',
                                  gridTemplateColumns: '56px minmax(0, 1fr)',
                                  gap: 1.25,
                                  alignItems: 'center',
                                }}
                              >
                                <Box
                                  sx={(theme) => ({
                                    width: 56,
                                    height: 72,
                                    borderRadius: 2.5,
                                    overflow: 'hidden',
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
                                      alt={`${game.title} cover art thumbnail`}
                                      sx={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        display: 'block',
                                      }}
                                    />
                                  ) : (
                                    <Stack
                                      alignItems="center"
                                      justifyContent="center"
                                      sx={{ width: '100%', height: '100%' }}
                                    >
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ textAlign: 'center', lineHeight: 1.2, px: 0.5 }}
                                      >
                                        No art
                                      </Typography>
                                    </Stack>
                                  )}
                                </Box>

                                <Typography
                                  sx={{
                                    fontWeight: 800,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                  }}
                                >
                                  {game.title}
                                </Typography>
                              </Box>
                            </Box>
                          );
                        })}
                      </Stack>
                    ) : null}
                  </Stack>
                </Paper>
              </Stack>

              {!isMobile ? (
                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...sectionCardStyles(theme),
                    alignSelf: 'start',
                    height: { md: desktopPreviewHeight },
                    minHeight: { md: desktopPreviewHeight },
                    maxHeight: { md: desktopPreviewHeight },
                    overflow: 'hidden',
                  })}
                >
                  <Stack
                    spacing={2}
                    sx={{
                      height: '100%',
                      minHeight: 0,
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Game Preview
                    </Typography>

                    {selectedGame ? (
                      <Stack
                        spacing={2}
                        sx={{
                          flex: 1,
                          minHeight: 0,
                          overflowY: 'auto',
                          pr: 0.5,
                        }}
                      >
                        <Box
                          sx={{
                            display: 'grid',
                            justifyItems: 'center',
                            gap: 1.5,
                          }}
                        >
                          <Box
                            sx={(currentTheme) => ({
                              width: { xs: 180, lg: 220 },
                              aspectRatio: '3 / 4',
                              borderRadius: 4,
                              overflow: 'hidden',
                              boxShadow:
                                currentTheme.palette.mode === 'light'
                                  ? '0 18px 40px rgba(70, 39, 131, 0.20)'
                                  : '0 22px 48px rgba(0, 0, 0, 0.34)',
                              backgroundColor:
                                currentTheme.palette.mode === 'light'
                                  ? 'rgba(34, 27, 55, 0.08)'
                                  : 'rgba(255, 255, 255, 0.10)',
                            })}
                          >
                            {selectedGame.coverUrl ? (
                              <Box
                                component="img"
                                src={selectedGame.coverUrl}
                                alt={`${selectedGame.title} cover art`}
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  display: 'block',
                                }}
                              />
                            ) : (
                              <Stack
                                alignItems="center"
                                justifyContent="center"
                                sx={{ height: '100%', px: 1 }}
                              >
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ textAlign: 'center' }}
                                >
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
                              {selectedGame.title}
                            </Typography>
                            <Typography color="text.secondary">
                              {selectedGame.releaseYear
                                ? `Released ${selectedGame.releaseYear}`
                                : 'Release year unavailable'}
                            </Typography>
                          </Stack>
                        </Box>

                        <Stack spacing={1.5} sx={{ flex: 1 }}>
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Genres
                            </Typography>
                            <Typography sx={{ fontWeight: 700, mt: 0.5 }}>
                              {selectedGame.genres.length > 0
                                ? selectedGame.genres.join(', ')
                                : 'Not available yet'}
                            </Typography>
                          </Box>

                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Platforms
                            </Typography>
                            <Typography sx={{ fontWeight: 700, mt: 0.5 }}>
                              {selectedGame.platforms.length > 0
                                ? selectedGame.platforms.join(', ')
                                : 'Not available yet'}
                            </Typography>
                          </Box>

                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Summary
                            </Typography>
                            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                              {selectedGame.summary}
                            </Typography>
                          </Box>
                        </Stack>

                        <Button
                          variant="contained"
                          color="secondary"
                          startIcon={<AddRoundedIcon />}
                          sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
                          onClick={handleOpenAddToLibraryModal}
                        >
                          Add to library
                        </Button>
                      </Stack>
                    ) : (
                      <Stack justifyContent="center" sx={{ flex: 1, minHeight: 260 }}>
                        <Typography color="text.secondary">
                          No game chosen yet
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                </Paper>
              ) : null}
            </Box>
          </Stack>
        </Paper>
      </Container>

      <PreviewModal
        game={selectedGame}
        open={isMobile && isPreviewModalOpen && Boolean(selectedGame)}
        onClose={handleClosePreviewModal}
        onOpenAddToLibraryModal={handleOpenAddToLibraryModal}
      />

      <AddToLibraryModal
        game={selectedGame}
        open={isAddToLibraryModalOpen && Boolean(selectedGame)}
        onClose={handleCloseAddToLibraryModal}
        selectedPlatform={selectedPlatform}
        onSelectedPlatformChange={setSelectedPlatform}
        selectedStatus={selectedStatus}
        onSelectedStatusChange={setSelectedStatus}
        onAddToLibrary={handleAddToLibrary}
        isAddingToLibrary={isAddingToLibrary}
        addToLibraryError={addToLibraryError}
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

export default SearchPage;
