import { useState, useEffect, useMemo } from 'react';
import { Container, Typography, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, FormControl, InputLabel, Select, MenuItem, SelectChangeEvent, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useNavigate } from 'react-router';
import { ungzip } from 'pako';
import { useAppContext } from '../../context/AppContext';
import { generateSearchText } from '../../utils/titleUtils';
import { difficultyKey } from '../../constants/difficultyConstrains';
import { Page, PageHeader } from '../../components/Page';
import SectionCard from '../../components/SectionCard';
import { Note, NoteGroup } from '../../components/Notes';
import { acInfDiffMap } from '../../constants/titleConstrains';

const EditSongSelectPage = () => {
  const { mode } = useAppContext();
  const navigate = useNavigate();
  const [songs, setSongs] = useState<any[]>([]);
  const [songSearch, setSongSearch] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<number>(12);
  const [openResetDialog, setOpenResetDialog] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const titleRes = await fetch('https://chinimuruhi.github.io/IIDX-Data-Table/textage/title.json');
        const titles = await titleRes.json();

        const chartRes = await fetch('https://chinimuruhi.github.io/IIDX-Data-Table/textage/chart-info.json.gz');
        const chartBuffer = await chartRes.arrayBuffer();
        const chartJson = JSON.parse(new TextDecoder().decode(ungzip(new Uint8Array(chartBuffer))));

        const songList = [];

        for (const id of Object.keys(titles)) {
          for (const difficulty of difficultyKey) {
            const diffNumber = difficultyKey.indexOf(difficulty);
            const key = `${id}_${diffNumber}`;
            if (chartJson[id]['level'][mode.toLowerCase()][diffNumber] === 0) continue;
            if (!chartJson[id]['in_ac'] && !chartJson[id]['in_inf']) continue;
            songList.push({
              key, id, diffNumber, difficulty,
              title: titles[id],
              normalizeTitle: generateSearchText(titles[id]),
              level: chartJson[id]['level'][mode.toLowerCase()][diffNumber]
            })
          }
        }

        setSongs(songList);
      } catch (err) {
        console.error('Error loading song data:', err);
      }
    };

    fetchData();
  }, []);

  const filteredSongs = useMemo(() => {
    return songs.filter(song =>
      (songSearch === '' || song.normalizeTitle.includes(generateSearchText(songSearch)))
      && song.level === selectedLevel
    ).sort((a, b) => a.title.localeCompare(b.title));
  }, [songSearch, selectedLevel, songs]);

  const handleSelectSong = (songId: string, difficulty: string) => {
    navigate(`/edit/${songId}/${difficulty}`);
  };

  const handleLevelChange = (event: SelectChangeEvent<string>) => {
    setSelectedLevel(Number(event.target.value));
  };

  const handleResetClick = () => {
    setOpenResetDialog(true);
  };

  const handleResetCancel = () => {
    setOpenResetDialog(false);
  };

  const handleResetConfirm = () => {
    localStorage.setItem('diff', '{}');
    setOpenResetDialog(false);
  };

  return (
    <Page>
      <PageHeader compact title="スコア手動登録" />
      <SectionCard>
        <Container maxWidth={false} disableGutters>

          <Box sx={{ mb: 2 }}>
            <Button variant="outlined" onClick={handleResetClick}>
              更新差分クリア
            </Button>
            <NoteGroup sx={{ mb: 0 }}>
              <Note>このページで登録したデータは更新差分ページにも追加されます。プレー日が変わるたびに更新差分をクリアすることを推奨します（登録したスコアは削除されません）。</Note>
              <Note>新曲はtextage様に追加されてから対応まで最大1週間程度かかります。楽曲リストは毎週水曜午前10時に更新されます。</Note>
            </NoteGroup>
          </Box>

          {/* 曲名検索 */}
          <TextField
            label="曲名検索"
            value={songSearch}
            onChange={(e) => setSongSearch(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>レベルを選択</InputLabel>
            <Select
              value={String(selectedLevel)}
              onChange={handleLevelChange}
              label="レベルを選択"
            >
              {Array.from({ length: 12 }, (_, index) => (
                <MenuItem key={index + 1} value={index + 1}>
                  ⭐︎{index + 1}
                </MenuItem>
              ))}
            </Select>
          </FormControl>


          <TableContainer sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ cursor: 'pointer' }}>曲名</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSongs.map((song) => (
                  <TableRow
                    key={`${song.key}`}
                    onClick={() => handleSelectSong(song.id, song.diffNumber)}
                    hover
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>{song.title} [{song.difficulty}]{acInfDiffMap[song.id] ? ' (INFINITAS)' : ''}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Dialog open={openResetDialog} onClose={handleResetCancel}>
            <DialogTitle>更新差分クリア</DialogTitle>
            <DialogContent>
              <Typography variant="body1">
                更新差分をクリアしてもよろしいですか？
              </Typography>
              <Typography variant="body1">
                ※ 登録したスコアは削除されません。
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleResetCancel} color="primary">
                キャンセル
              </Button>
              <Button onClick={handleResetConfirm} color="secondary">
                リセット
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
      </SectionCard>
    </Page>
  );
};

export default EditSongSelectPage;
