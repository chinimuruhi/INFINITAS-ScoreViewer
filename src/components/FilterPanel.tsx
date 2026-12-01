import React, { useState } from 'react';
import {
  Box, FormControl, InputLabel, Select, MenuItem, Checkbox, ListItemText,
  Collapse, Button, IconButton, Typography
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { FilterList, FilterListOff } from '@mui/icons-material';
import { FilterState } from '../types/Types';
import { simpleClearName } from '../constants/clearConstrains';
import { difficultyDetailKeys, difficultyKey } from '../constants/difficultyConstrains';
import { useDataContext } from '../context/DataContext';

type Props = {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
};

const FilterPanel = ({ filters, onChange }: Props) => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const { versionLabels, labelMap, categoryLabels } = useDataContext();

  const [open, setOpen] = useState(false);
  const [pendingFilters, setPendingFilters] = useState<FilterState>(filters);

  const handleApply = () => onChange(pendingFilters);

  // 共通スタイル（選択欄は PC・スマホとも small サイズ。ラベル位置は MUI の標準に任せる）
  const selectBaseSx = {
    '& .MuiSelect-select': { fontSize: isXs ? 13 : 14 },
  } as const;

  const menuProps = {
    slotProps: {
      paper: {
        sx: {
          maxHeight: isXs ? 280 : 360,
          '& .MuiMenuItem-root': {
            fontSize: isXs ? 13 : 14,
            minHeight: 'unset',
            py: 0.75,
          },
          '& .MuiCheckbox-root': { p: isXs ? 0.5 : 0.75 },
        },
      },
    },
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <IconButton onClick={() => setOpen(!open)} size={isXs ? 'small' : 'medium'}>
          {open ? <FilterListOff fontSize={isXs ? 'small' : 'medium'} /> : <FilterList fontSize={isXs ? 'small' : 'medium'} />}
        </IconButton>
        <Typography
          variant="button"
          onClick={() => setOpen(!open)}
          sx={{ cursor: 'pointer', fontSize: isXs ? 12 : 13 }}
        >
          {open ? 'フィルターを閉じる' : 'フィルターを開く'}
        </Typography>
      </Box>

      <Collapse in={open}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 2, pt: 1, mb: 2 }}>
        {/* クリアランプ */}
        <FormControl fullWidth size="small">
          <InputLabel id="filter-cleartype-label">クリアランプ</InputLabel>
          <Select
            labelId="filter-cleartype-label"
            label="クリアランプ"
            multiple
            value={pendingFilters?.cleartype || []}
            onChange={(e) => setPendingFilters({ ...pendingFilters, cleartype: e.target.value as number[] })}
            renderValue={(selected) => (selected as number[]).map((v) => simpleClearName[v]).join(', ')}
            MenuProps={menuProps}
            sx={selectBaseSx}
          >
            {simpleClearName.map((label, index) => (
              <MenuItem key={index} value={index}>
                <Checkbox checked={pendingFilters?.cleartype?.includes(index) || false} />
                <ListItemText slotProps={{ primary: { sx: { fontSize: isXs ? 13 : 14 } } }} primary={label} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* 譜面難易度  */}
        <FormControl fullWidth size="small">
          <InputLabel id="filter-difficulty-label">譜面難易度</InputLabel>
          <Select
            labelId="filter-difficulty-label"
            label="譜面難易度"
            multiple
            value={pendingFilters?.difficultyPattern || []}
            onChange={(e) => setPendingFilters({ ...pendingFilters, difficultyPattern: e.target.value as number[] })}
            renderValue={(selected) => (selected as number[]).map((v) => difficultyDetailKeys[v]).join(', ')}
            MenuProps={menuProps}
            sx={selectBaseSx}
          >
            {difficultyDetailKeys.map((label, index) => (
              <MenuItem key={index} value={index}>
                <Checkbox checked={pendingFilters?.difficultyPattern?.includes(index) || false} />
                <ListItemText slotProps={{ primary: { sx: { fontSize: isXs ? 13 : 14 } } }} primary={label} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* 解禁状況 */}
        <FormControl fullWidth size="small">
          <InputLabel id="filter-unlocked-label">INFINITAS解禁状況（Reflux）</InputLabel>
          <Select
            labelId="filter-unlocked-label"
            label="INFINITAS解禁状況（Reflux）"
            value={pendingFilters?.unlocked ?? ''}
            onChange={(e) =>
              setPendingFilters({
                ...pendingFilters,
                unlocked: e.target.value === '' ? undefined : e.target.value === 'true',
              })
            }
            MenuProps={menuProps}
            sx={selectBaseSx}
          >
            <MenuItem value="">すべて</MenuItem>
            <MenuItem value="true">解禁済み</MenuItem>
            <MenuItem value="false">未解禁</MenuItem>
          </Select>
        </FormControl>

        {/* 収録状況 */}
        <FormControl fullWidth size="small">
          <InputLabel id="filter-release-label">AC/INFINITAS収録状況</InputLabel>
          <Select
            labelId="filter-release-label"
            label="AC/INFINITAS収録状況"
            value={pendingFilters?.releaseType || ''}
            onChange={(e) =>
              setPendingFilters({
                ...pendingFilters,
                releaseType: (e.target.value as typeof filters.releaseType) || undefined,
              })
            }
            MenuProps={menuProps}
            sx={selectBaseSx}
          >
            <MenuItem value="">すべて</MenuItem>
            <MenuItem value="ac">AC収録</MenuItem>
            <MenuItem value="inf">INFINITAS収録</MenuItem>
            <MenuItem value="ac_only">ACのみ収録</MenuItem>
            <MenuItem value="inf_only">INFINITASのみ収録</MenuItem>
          </Select>
        </FormControl>

        {/* バージョン */}
        <FormControl fullWidth size="small">
          <InputLabel id="filter-version-label">バージョン</InputLabel>
          <Select
            labelId="filter-version-label"
            label="バージョン"
            multiple
            value={pendingFilters?.version || []}
            onChange={(e) => setPendingFilters({ ...pendingFilters, version: e.target.value as number[] })}
            renderValue={(selected) => (selected as number[]).map((v) => versionLabels[v] || v).join(', ')}
            MenuProps={menuProps}
            sx={selectBaseSx}
          >
            {Object.keys(versionLabels).sort((a, b) => parseInt(a) - parseInt(b)).map((key) => (
              <MenuItem key={key} value={parseInt(key, 10)}>
                <Checkbox checked={pendingFilters?.version?.includes(parseInt(key, 10)) || false} />
                <ListItemText slotProps={{ primary: { sx: { fontSize: isXs ? 13 : 14 } } }} primary={versionLabels[parseInt(key, 10)]} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* 楽曲パック */}
        <FormControl fullWidth size="small">
          <InputLabel id="filter-label-label">楽曲パック</InputLabel>
          <Select
            labelId="filter-label-label"
            label="楽曲パック"
            multiple
            value={pendingFilters?.label || []}
            onChange={(e) => setPendingFilters({ ...pendingFilters, label: e.target.value as number[] })}
            renderValue={(selected) => (selected as number[]).map((v) => labelMap[v] || v).join(', ')}
            MenuProps={menuProps}
            sx={selectBaseSx}
          >
            {Object.keys(labelMap).sort((a, b) => parseInt(a) - parseInt(b)).map((key) => (
              <MenuItem key={key} value={parseInt(key, 10)}>
                <Checkbox checked={pendingFilters?.label?.includes(parseInt(key, 10)) || false} />
                <ListItemText slotProps={{ primary: { sx: { fontSize: isXs ? 13 : 14 } } }} primary={labelMap[parseInt(key, 10)]} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* 譜面カテゴリー */}
        <FormControl fullWidth size="small">
          <InputLabel id="filter-category-label">譜面カテゴリー</InputLabel>
          <Select
            labelId="filter-category-label"
            label="譜面カテゴリー"
            multiple
            value={pendingFilters?.category || []}
            onChange={(e) => setPendingFilters({ ...pendingFilters, category: e.target.value as number[] })}
            renderValue={(selected) => (selected as number[]).map((v) => categoryLabels[v] ?? v).join(', ')}
            MenuProps={menuProps}
            sx={selectBaseSx}
          >
            {categoryLabels.map((label, index) => (
              <MenuItem key={index} value={index}>
                <Checkbox checked={pendingFilters?.category?.includes(index) || false} />
                <ListItemText slotProps={{ primary: { sx: { fontSize: isXs ? 13 : 14 } } }} primary={label} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        </Box>

        <Box sx={{ textAlign: 'right' }}>
          <Button
            variant="contained"
            size={isXs ? 'small' : 'medium'}
            onClick={handleApply}
            sx={{ fontSize: isXs ? 12 : 14, fontWeight: 700 }}
          >
            フィルターを適用
          </Button>
        </Box>
      </Collapse>
    </Box>
  );
};

export default FilterPanel;
