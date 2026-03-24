import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { useColors } from "../../lib/useColors";
import { api } from "../../lib/api";
import type { Recipe } from "@recipe-book/shared";
import { MEAL_TYPES, CATEGORIES } from "@recipe-book/shared";

type MealType = (typeof MEAL_TYPES)[number];
type Category = (typeof CATEGORIES)[number];

export default function RecipeListScreen() {
  const colors = useColors();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedMealType, setSelectedMealType] = useState<MealType | null>(
    null
  );
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );

  const fetchRecipes = useCallback(async () => {
    try {
      setError(null);
      const params: Record<string, string> = {};
      if (search.trim()) params.q = search.trim();
      if (selectedMealType) params.mealType = selectedMealType;
      if (selectedCategory) params.category = selectedCategory;
      const data = await api.recipes.list(params);
      setRecipes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load recipes");
    }
  }, [search, selectedMealType, selectedCategory]);

  useEffect(() => {
    setLoading(true);
    fetchRecipes().finally(() => setLoading(false));
  }, [fetchRecipes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchRecipes();
    setRefreshing(false);
  }, [fetchRecipes]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: colors.background,
        },
        searchContainer: {
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 8,
        },
        searchInput: {
          backgroundColor: colors.surface,
          color: colors.text,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 10,
          paddingHorizontal: 14,
          paddingVertical: 10,
          fontSize: 16,
        },
        filtersRow: {
          paddingHorizontal: 16,
          paddingBottom: 8,
        },
        filterLabel: {
          fontSize: 13,
          fontWeight: "600",
          color: colors.textSecondary,
          marginBottom: 6,
          marginTop: 4,
        },
        chipScroll: {
          flexDirection: "row",
          gap: 8,
        },
        chip: {
          paddingHorizontal: 14,
          paddingVertical: 6,
          borderRadius: 16,
          backgroundColor: colors.chip,
        },
        chipActive: {
          backgroundColor: colors.chipActive,
        },
        chipText: {
          fontSize: 13,
          color: colors.textSecondary,
          textTransform: "capitalize",
        },
        chipTextActive: {
          color: colors.chipActiveText,
        },
        listContent: {
          paddingHorizontal: 16,
          paddingBottom: 24,
        },
        card: {
          backgroundColor: colors.surface,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 16,
          marginBottom: 10,
        },
        cardTitle: {
          fontSize: 17,
          fontWeight: "600",
          color: colors.text,
          marginBottom: 4,
        },
        cardDescription: {
          fontSize: 14,
          color: colors.textSecondary,
          lineHeight: 20,
        },
        cardMeta: {
          flexDirection: "row",
          gap: 8,
          marginTop: 8,
        },
        badge: {
          backgroundColor: colors.chip,
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
        },
        badgeText: {
          fontSize: 12,
          color: colors.textSecondary,
          textTransform: "capitalize",
        },
        emptyContainer: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 80,
        },
        emptyText: {
          fontSize: 16,
          color: colors.textTertiary,
        },
        errorText: {
          fontSize: 14,
          color: colors.danger,
          textAlign: "center",
          padding: 16,
        },
        center: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        },
      }),
    [colors]
  );

  const renderChip = (
    label: string,
    isActive: boolean,
    onPress: () => void
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[styles.chip, isActive && styles.chipActive]}
    >
      <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );

  const renderCard = ({ item }: { item: Recipe }) => (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/recipes/${item.id}`)}
    >
      <Text style={styles.cardTitle} numberOfLines={2}>
        {item.title}
      </Text>
      {item.description ? (
        <Text style={styles.cardDescription} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}
      <View style={styles.cardMeta}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.mealType}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.category}</Text>
        </View>
      </View>
    </Pressable>
  );

  const ListHeader = (
    <>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search recipes..."
          placeholderTextColor={colors.textTertiary}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      <View style={styles.filtersRow}>
        <Text style={styles.filterLabel}>Meal Type</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {MEAL_TYPES.map((mt) =>
            renderChip(mt, selectedMealType === mt, () =>
              setSelectedMealType(selectedMealType === mt ? null : mt)
            )
          )}
        </ScrollView>
        <Text style={styles.filterLabel}>Category</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {CATEGORIES.map((cat) =>
            renderChip(cat, selectedCategory === cat, () =>
              setSelectedCategory(selectedCategory === cat ? null : cat)
            )
          )}
        </ScrollView>
      </View>
    </>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No recipes found</Text>
            </View>
          )
        }
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}
