import { CircleAlert, Leaf } from 'lucide-react';
import { type JSX, useRef, useState } from 'react';
import { useTranslations } from 'use-intl';

import { type ExtraIngredient, useExtraIngredients } from '@/entities/extra-ingredient';
import { ActionButton } from '@/shared/kit';

import { AddExtraIngredientButton } from './add-extra-ingredient-button';
import { DeleteExtraIngredientDialog } from './delete-extra-ingredient-dialog';
import { ExtraIngredientFormDialog } from './extra-ingredient-form-dialog';
import { ExtraIngredientRow } from './extra-ingredient-row';
import { ExtraIngredientsMessage } from './extra-ingredients-message';
import { ExtraIngredientsSkeleton } from './extra-ingredients-skeleton';
import { ExtraIngredientsTable } from './extra-ingredients-table';

export function ExtraIngredientsSection(): JSX.Element {
  const t = useTranslations();
  const { extraIngredients, isExtraIngredientsFailed, reloadExtraIngredients } = useExtraIngredients();
  const [selectedExtraIngredient, setSelectedExtraIngredient] = useState<ExtraIngredient | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const isListLoading = !extraIngredients && !isExtraIngredientsFailed;
  const isListEmpty = extraIngredients?.length === 0;
  const isListFilled = Boolean(extraIngredients?.length);

  const openCreateForm = (): void => {
    setSelectedExtraIngredient(undefined);
    setIsFormOpen(true);
  };

  const openEditForm = (extraIngredient: ExtraIngredient): void => {
    setSelectedExtraIngredient(extraIngredient);
    setIsFormOpen(true);
  };

  const openDeleteDialog = (extraIngredient: ExtraIngredient): void => {
    setSelectedExtraIngredient(extraIngredient);
    setIsDeleteOpen(true);
  };

  const getFocusAfterClose = (): HTMLElement | boolean | null => {
    const isSelectedListed = extraIngredients?.some(({ id }) => id === selectedExtraIngredient?.id);

    return isSelectedListed || addButtonRef.current;
  };

  const addButton = (
    <AddExtraIngredientButton
      ref={addButtonRef}
      onClick={openCreateForm}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {!isListEmpty && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">
            {extraIngredients && t('extraIngredient.count', { count: extraIngredients.length })}
          </span>
          {addButton}
        </div>
      )}
      {isListLoading && <ExtraIngredientsSkeleton />}
      {isExtraIngredientsFailed && (
        <ExtraIngredientsMessage
          Icon={CircleAlert}
          title={t('extraIngredient.loadFailed')}
        >
          <ActionButton onClick={reloadExtraIngredients}>{t('kit.retry')}</ActionButton>
        </ExtraIngredientsMessage>
      )}
      {isListEmpty && (
        <ExtraIngredientsMessage
          Icon={Leaf}
          title={t('extraIngredient.empty')}
          text={t('extraIngredient.emptyText')}
        >
          {addButton}
        </ExtraIngredientsMessage>
      )}
      {isListFilled && (
        <ExtraIngredientsTable>
          {extraIngredients?.map((extraIngredient) => (
            <ExtraIngredientRow
              key={extraIngredient.id}
              extraIngredient={extraIngredient}
              onEdit={openEditForm}
              onDelete={openDeleteDialog}
            />
          ))}
        </ExtraIngredientsTable>
      )}
      <ExtraIngredientFormDialog
        extraIngredient={selectedExtraIngredient}
        isOpen={isFormOpen}
        finalFocus={getFocusAfterClose}
        onClose={() => setIsFormOpen(false)}
      />
      {selectedExtraIngredient && (
        <DeleteExtraIngredientDialog
          extraIngredient={selectedExtraIngredient}
          isOpen={isDeleteOpen}
          finalFocus={getFocusAfterClose}
          onClose={() => setIsDeleteOpen(false)}
        />
      )}
    </div>
  );
}
