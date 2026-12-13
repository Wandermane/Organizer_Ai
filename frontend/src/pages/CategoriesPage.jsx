import { categoriesApi } from '../api/categories';
import useCurrentUser from '../hooks/useCurrentUser';
import useCategories from '../hooks/useCategories';
import CategoryGroupsCard from '../components/categories/CategoryGroupsCard';
import CategoriesCard from '../components/categories/CategoriesCard';

export default function CategoriesPage() {
  const user = useCurrentUser();
  const { categories, groups, reload } = useCategories(user?.user_id, {
    withGroups: true,
  });

  const run = async (action, errorText) => {
    try {
      await action();
      await reload();
      return true;
    } catch (err) {
      alert(errorText);
      return false;
    }
  };

  const createGroup = (name) =>
    run(
      () => categoriesApi.createGroup({ userId: user.user_id, name }),
      'Ошибка при создании группы'
    );

  const createCategory = ({ name, groupId }) =>
    run(
      () => categoriesApi.create({ userId: user.user_id, name, groupId }),
      'Ошибка при создании категории'
    );

  const deleteGroup = (id) =>
    run(() => categoriesApi.removeGroup(id), 'Не удалось удалить группу');

  const deleteCategory = (id) =>
    run(() => categoriesApi.remove(id), 'Не удалось удалить категорию');

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <CategoryGroupsCard
        groups={groups}
        onCreate={createGroup}
        onDelete={deleteGroup}
      />
      <CategoriesCard
        categories={categories}
        groups={groups}
        onCreate={createCategory}
        onDelete={deleteCategory}
      />
    </div>
  );
}
