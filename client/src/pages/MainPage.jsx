import { useEffect, useState } from 'react';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import {
  Box,
  Container,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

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

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const statCards = [
  {
    key: 'totalGames',
    label: 'Games In Library',
    icon: <SportsEsportsRoundedIcon fontSize="small" />,
  },
  {
    key: 'finishedGames',
    label: 'Finished Games',
    icon: <EmojiEventsRoundedIcon fontSize="small" />,
  },
  {
    key: 'currentlyPlaying',
    label: 'Currently Playing',
    icon: <AccessTimeRoundedIcon fontSize="small" />,
  },
  {
    key: 'notStartedYet',
    label: 'Not Started Yet',
    icon: <StarRoundedIcon fontSize="small" />,
  },
];

const buildCoverGradient = (index) => {
  const gradients = [
    'linear-gradient(160deg, rgba(130, 102, 237, 0.96), rgba(83, 197, 219, 0.88))',
    'linear-gradient(160deg, rgba(255, 145, 77, 0.94), rgba(242, 96, 145, 0.88))',
    'linear-gradient(160deg, rgba(103, 175, 108, 0.94), rgba(65, 132, 175, 0.88))',
    'linear-gradient(160deg, rgba(69, 57, 121, 0.96), rgba(167, 148, 242, 0.88))',
  ];

  return gradients[index % gradients.length];
};

const MainPage = ({ user, onSessionExpired }) => {
  const [dashboardStats, setDashboardStats] = useState({
    totalGames: 0,
    finishedGames: 0,
    currentlyPlaying: 0,
    notStartedYet: 0,
    mostUsedPlatform: null,
    mostUsedPlatforms: [],
    mostPreferredGenre: null,
    mostPreferredGenres: [],
    recentGames: [],
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState('');

  const firstName = user?.firstName?.trim() || 'Player';

  useEffect(() => {
    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      onSessionExpired?.();
      setIsLoadingStats(false);
      setStatsError('Please log in again to load your dashboard.');
      return;
    }

    const loadDashboardStats = async () => {
      try {
        setIsLoadingStats(true);
        setStatsError('');

        const response = await fetch(`${apiBaseUrl}/api/dashboard/stats`, {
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

          throw new Error(responseData.message || 'Unable to load dashboard statistics.');
        }

        setDashboardStats({
          totalGames: responseData.totalGames ?? 0,
          finishedGames: responseData.finishedGames ?? 0,
          currentlyPlaying: responseData.currentlyPlaying ?? 0,
          notStartedYet: responseData.notStartedYet ?? 0,
          mostUsedPlatform: responseData.mostUsedPlatform ?? null,
          mostUsedPlatforms: Array.isArray(responseData.mostUsedPlatforms)
            ? responseData.mostUsedPlatforms
            : [],
          mostPreferredGenre: responseData.mostPreferredGenre ?? null,
          mostPreferredGenres: Array.isArray(responseData.mostPreferredGenres)
            ? responseData.mostPreferredGenres
            : [],
          recentGames: responseData.recentGames ?? [],
        });
      } catch (error) {
        setStatsError(error.message || 'Unable to load dashboard statistics.');
      } finally {
        setIsLoadingStats(false);
      }
    };

    loadDashboardStats();
  }, [onSessionExpired]);

  return (
    <Box sx={pageBackground}>
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 2.5, sm: 3.5, md: 4.5 },
        }}
      >
        <Stack spacing={{ xs: 2, sm: 2.5, md: 3 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.1fr 1.9fr' },
              gap: { xs: 2, md: 2.5 },
              alignItems: 'start',
            }}
          >
            <Stack spacing={{ xs: 2, md: 2.5 }}>
              <Paper
                elevation={0}
                sx={(theme) => ({
                  ...surfaceStyles(theme),
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: 6,
                  background:
                    theme.palette.mode === 'light'
                      ? 'linear-gradient(160deg, rgba(255,255,255,0.92), rgba(245,236,255,0.86))'
                      : 'linear-gradient(160deg, rgba(43,35,68,0.95), rgba(22,18,36,0.92))',
                })}
              >
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="h2" gutterBottom>
                      Welcome back, {firstName}
                    </Typography>
                    <Typography color="text.secondary">
                      Here&apos;s a quick snapshot of your backlog progress so far.
                    </Typography>
                  </Box>
                </Stack>
              </Paper>

              <Paper
                elevation={0}
                sx={(theme) => ({
                  ...surfaceStyles(theme),
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: 6,
                })}
              >
                <Stack spacing={2}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Recently added games to the library
                  </Typography>
                  {isLoadingStats ? (
                    <Typography color="text.secondary">
                      Loading recently added games...
                    </Typography>
                  ) : null}
                  {!isLoadingStats && statsError ? (
                    <Typography color="error.light">{statsError}</Typography>
                  ) : null}
                  {!isLoadingStats && !statsError && dashboardStats.recentGames.length === 0 ? (
                    <Typography color="text.secondary">
                      No games have been added to the library yet.
                    </Typography>
                  ) : null}
                  {!isLoadingStats && !statsError && dashboardStats.recentGames.length > 0 ? (
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                          xs: 'repeat(2, minmax(0, 1fr))',
                          sm: 'repeat(3, minmax(0, 1fr))',
                          md: 'repeat(2, minmax(0, 1fr))',
                        },
                        gap: 1.5,
                      }}
                    >
                      {dashboardStats.recentGames.map((game, index) => (
                        <Box
                          key={game.libraryGameId}
                          sx={(theme) => ({
                            ...surfaceStyles(theme),
                            overflow: 'hidden',
                            borderRadius: 4,
                            backgroundColor:
                              theme.palette.mode === 'light'
                                ? 'rgba(255, 252, 245, 0.76)'
                                : 'rgba(29, 24, 46, 0.76)',
                          })}
                        >
                          <Box
                            sx={{
                              aspectRatio: '3 / 4',
                              background: buildCoverGradient(index),
                            }}
                          >
                            {game.coverUrl ? (
                              <Box
                                component="img"
                                src={game.coverUrl}
                                alt={`${game.gameName} box art thumbnail`}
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
                                  p: 1.5,
                                  color: '#fff',
                                  textAlign: 'center',
                                }}
                              >
                                <SportsEsportsRoundedIcon />
                                <Typography variant="caption" sx={{ mt: 1, fontWeight: 800 }}>
                                  No boxart
                                </Typography>
                              </Stack>
                            )}
                          </Box>
                          <Box sx={{ p: 1.25 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                color: 'text.secondary',
                                fontWeight: 800,
                              }}
                            >
                              {game.selectedPlatform || 'Platform unavailable'}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  ) : null}
                </Stack>
              </Paper>
            </Stack>

            <Stack spacing={{ xs: 2, md: 2.5 }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    xl: 'repeat(4, minmax(0, 1fr))',
                  },
                  gap: 2,
                }}
              >
                {statCards.map((card) => (
                  <Paper
                    key={card.label}
                    elevation={0}
                    sx={(theme) => ({
                      ...surfaceStyles(theme),
                      p: { xs: 2, sm: 2.5 },
                      borderRadius: 5,
                      minHeight: { xs: 'auto', xl: 220 },
                    })}
                  >
                    <Stack spacing={2} justifyContent="space-between" sx={{ height: '100%' }}>
                      <Box
                        sx={{
                          width: 42,
                          height: 42,
                          borderRadius: '14px',
                          display: 'grid',
                          placeItems: 'center',
                          color: '#fff',
                          background:
                            'linear-gradient(135deg, rgba(130, 102, 237, 0.98), rgba(167, 148, 242, 0.95))',
                        }}
                      >
                        {card.icon}
                      </Box>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                          {card.label}
                        </Typography>
                        <Typography
                          variant="h3"
                          sx={{
                            mt: 1.25,
                            fontWeight: 800,
                            lineHeight: 1,
                          }}
                        >
                          {isLoadingStats ? '--' : dashboardStats[card.key]}
                        </Typography>
                        {statsError ? (
                          <Typography color="error.light" variant="body2" sx={{ mt: 1.25 }}>
                            {statsError}
                          </Typography>
                        ) : null}
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
                  gap: 2,
                }}
              >
                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...surfaceStyles(theme),
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 6,
                  })}
                >
                  <Stack spacing={1.5}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Most used platform
                    </Typography>
                    {isLoadingStats ? (
                      <Typography variant="h5" sx={{ fontWeight: 800 }}>
                        --
                      </Typography>
                    ) : null}
                    {!isLoadingStats && !statsError ? (
                      dashboardStats.mostUsedPlatforms.length === 0 ? (
                        <Typography variant="h5" sx={{ fontWeight: 800 }}>
                          No platform data yet
                        </Typography>
                      ) : null
                    ) : null}
                    {!isLoadingStats && !statsError && dashboardStats.mostUsedPlatforms.length === 1 ? (
                      <Typography color="text.secondary">
                        Based on the {dashboardStats.totalGames} titles in your collection, your most
                        used system is {dashboardStats.mostUsedPlatforms[0].platformName}, with{' '}
                        {dashboardStats.mostUsedPlatforms[0].gameCount} titles.
                      </Typography>
                    ) : null}
                    {!isLoadingStats && !statsError && dashboardStats.mostUsedPlatforms.length > 1 ? (
                      <Stack spacing={1}>
                        <Typography color="text.secondary">
                          Based on the {dashboardStats.totalGames} games in your collection, your most
                          used platforms are:
                        </Typography>
                        <Stack component="ul" spacing={0.5} sx={{ pl: 2.5, m: 0 }}>
                          {dashboardStats.mostUsedPlatforms.map((platform) => (
                            <Typography
                              key={platform.platformName}
                              component="li"
                              color="text.secondary"
                            >
                              {platform.platformName} with {platform.gameCount} titles;
                            </Typography>
                          ))}
                        </Stack>
                      </Stack>
                    ) : null}
                    {statsError ? (
                      <Typography color="error.light">{statsError}</Typography>
                    ) : null}
                  </Stack>
                </Paper>

                <Paper
                  elevation={0}
                  sx={(theme) => ({
                    ...surfaceStyles(theme),
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 6,
                  })}
                >
                  <Stack spacing={1.5}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Most preferred genre
                    </Typography>
                    {isLoadingStats ? (
                      <Typography variant="h5" sx={{ fontWeight: 800 }}>
                        --
                      </Typography>
                    ) : null}
                    {!isLoadingStats && !statsError ? (
                      dashboardStats.mostPreferredGenres.length === 0 ? (
                        <Typography variant="h5" sx={{ fontWeight: 800 }}>
                          No genre data yet
                        </Typography>
                      ) : null
                    ) : null}
                    {!isLoadingStats && !statsError && dashboardStats.mostPreferredGenres.length === 1 ? (
                      <Typography color="text.secondary">
                        Based on the {dashboardStats.totalGames} titles in your collection, your most
                        preferred genre is {dashboardStats.mostPreferredGenres[0].genreName}, with{' '}
                        {dashboardStats.mostPreferredGenres[0].gameCount} titles.
                      </Typography>
                    ) : null}
                    {!isLoadingStats && !statsError && dashboardStats.mostPreferredGenres.length > 1 ? (
                      <Stack spacing={1}>
                        <Typography color="text.secondary">
                          Based on the {dashboardStats.totalGames} games in your collection, your most
                          preferred genres are:
                        </Typography>
                        <Stack component="ul" spacing={0.5} sx={{ pl: 2.5, m: 0 }}>
                          {dashboardStats.mostPreferredGenres.map((genre) => (
                            <Typography
                              key={genre.genreName}
                              component="li"
                              color="text.secondary"
                            >
                              {genre.genreName} with {genre.gameCount} titles;
                            </Typography>
                          ))}
                        </Stack>
                      </Stack>
                    ) : null}
                    {statsError ? (
                      <Typography color="error.light">{statsError}</Typography>
                    ) : null}
                  </Stack>
                </Paper>
              </Box>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default MainPage;
