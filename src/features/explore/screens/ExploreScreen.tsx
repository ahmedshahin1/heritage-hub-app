import React, { useMemo, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { FlashList } from '@shopify/flash-list';
import { exploreService, Monument } from '../api/exploreService';
import { ExploreHeader } from '../components/ExploreHeader';
import { MonumentCard } from '../components/MonumentCard';
import { FilterChip } from '../../../shared/components/FilterChip';
import { useSafeLayout } from '../../../shared/hooks/useSafeLayout';
import { useSpacing } from '../../../shared/hooks/useSpacing';
import { useTypography } from '../../../shared/hooks/useTypography';
import { useResponsiveCard } from '../../../shared/hooks/useResponsiveCard';
import { colors } from '../../../theme/colors';

const ALL_DESTINATIONS = 'All';

export const ExploreScreen = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDestination, setSelectedDestination] = useState(ALL_DESTINATIONS);
  const [feed, setFeed] = useState<Monument[]>(() => exploreService.getFeed());

  const tabBarHeight = useBottomTabBarHeight();
  const safeLayout = useSafeLayout({ tabBarHeight });
  const spacing = useSpacing();
  const type = useTypography();
  const { columns, cardWidth, gap } = useResponsiveCard({ minCardWidth: 140 });

  const destinations = useMemo(() => {
    const cities = Array.from(new Set(feed.map((item) => item.location.split(',')[0].trim())));
    return [ALL_DESTINATIONS, ...cities];
  }, [feed]);

  const filteredData = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return feed.filter((item) => {
      const matchesDestination = selectedDestination === ALL_DESTINATIONS
        || item.location.split(',')[0].trim() === selectedDestination;
      const matchesQuery = !query
        || item.title.toLowerCase().includes(query)
        || item.location.toLowerCase().includes(query);
      return matchesDestination && matchesQuery;
    });
  }, [feed, selectedDestination, searchQuery]);

  const toggleFavorite = (id: string) => {
    setFeed((prev) => prev.map((item) => (
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    )));
  };

  const sectionTitle = selectedDestination === ALL_DESTINATIONS ? t('explore.allDestinations') : selectedDestination;

  const listHeader = (
    <>
      <ExploreHeader
        title={t('explore.title')}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        sectionLabel={t('explore.destinationsLabel')}
      >
        {destinations.map((destination) => (
          <FilterChip
            key={destination}
            label={destination === ALL_DESTINATIONS ? t('explore.all') : destination}
            isSelected={selectedDestination === destination}
            onPress={() => setSelectedDestination(destination)}
          />
        ))}
      </ExploreHeader>

      <View
        style={[
          styles.sectionHeader,
          { paddingHorizontal: safeLayout.horizontalPadding, marginTop: spacing.lg, marginBottom: spacing.sm },
        ]}
      >
        <Text style={[styles.sectionTitle, { fontSize: type.h2.fontSize }]}>{sectionTitle}</Text>
        <Text style={[styles.resultCount, { fontSize: type.bodySmall.fontSize }]}>
          {t('common.places', { count: filteredData.length })}
        </Text>
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      {filteredData.length === 0 ? (
        <>
          {listHeader}
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { fontSize: type.body.fontSize }]}>{t('explore.empty')}</Text>
          </View>
        </>
      ) : (
        <FlashList
          key={`grid-${columns}`}
          data={filteredData}
          numColumns={columns}
          ListHeaderComponent={listHeader}
          renderItem={({ item }: { item: Monument }) => (
            <View style={{ width: cardWidth, marginStart: gap / 2, marginEnd: gap / 2 }}>
              <MonumentCard
                monument={item}
                width={cardWidth}
                onPress={() => console.log('Navigate to', item.id)}
                onFavorite={() => toggleFavorite(item.id)}
              />
            </View>
          )}
          contentContainerStyle={{
            paddingHorizontal: safeLayout.horizontalPadding - gap / 2,
            paddingBottom: safeLayout.contentBottomPadding,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: colors.textHeading,
  },
  resultCount: {
    color: colors.textMuted,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
  },
});
