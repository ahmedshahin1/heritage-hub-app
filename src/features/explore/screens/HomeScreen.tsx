import React, { useMemo, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { FlashList } from '@shopify/flash-list';
import { exploreService, Monument } from '../api/exploreService';
import { ExploreHeader } from '../components/ExploreHeader';
import { CategoryPill } from '../components/CategoryPill';
import { MonumentCard } from '../components/MonumentCard';
import { useSafeLayout } from '../../../shared/hooks/useSafeLayout';
import { useSpacing } from '../../../shared/hooks/useSpacing';
import { useTypography } from '../../../shared/hooks/useTypography';
import { useResponsiveCard } from '../../../shared/hooks/useResponsiveCard';
import { colors } from '../../../theme/colors';

// `id` doubles as the i18n key under `categories.*` (see src/i18n/locales) so
// labels render in Arabic/English without touching this list.
const CATEGORIES = [
  { id: 'recommended', image: require('../../../../assets/Home/icons/recommend-icon.png') },
  { id: 'popular', image: require('../../../../assets/Home/icons/popular.png') },
  { id: 'cities', image: require('../../../../assets/Home/icons/cities.png') },
  { id: 'museums', image: require('../../../../assets/Home/icons/museums.png') },
  { id: 'temples', image: require('../../../../assets/Home/icons/temples.png') },
];

export const HomeScreen = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('popular');
  const [feed, setFeed] = useState<Monument[]>(() => exploreService.getFeed());

  const tabBarHeight = useBottomTabBarHeight();
  const safeLayout = useSafeLayout({ tabBarHeight });
  const spacing = useSpacing();
  const type = useTypography();
  const { columns, cardWidth, gap } = useResponsiveCard({ minCardWidth: 140 });

  const filteredData = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return feed.filter((item) => {
      const matchesCategory = item.category === selectedCategory;
      const matchesQuery = !query
        || item.title.toLowerCase().includes(query)
        || item.location.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [feed, selectedCategory, searchQuery]);

  const toggleFavorite = (id: string) => {
    setFeed((prev) => prev.map((item) => (
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    )));
  };

  const selectedCategoryTitle = t(`categories.${selectedCategory}`);

  const listHeader = (
    <>
      <ExploreHeader
        title={t('home.title')}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        sectionLabel={t('home.categoriesLabel')}
      >
        {CATEGORIES.map((cat) => (
          <CategoryPill
            key={cat.id}
            title={t(`categories.${cat.id}`)}
            image={cat.image}
            isSelected={selectedCategory === cat.id}
            onPress={() => setSelectedCategory(cat.id)}
          />
        ))}
      </ExploreHeader>

      <View
        style={[
          styles.sectionHeader,
          { paddingHorizontal: safeLayout.horizontalPadding, marginTop: spacing.lg, marginBottom: spacing.sm },
        ]}
      >
        <Text style={[styles.sectionTitle, { fontSize: type.h2.fontSize }]}>{selectedCategoryTitle}</Text>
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
            <Text style={[styles.emptyText, { fontSize: type.body.fontSize }]}>{t('home.empty')}</Text>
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
