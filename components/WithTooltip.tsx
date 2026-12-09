import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  Placement,
  shift,
  useDelayGroup,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  useRole,
} from "@floating-ui/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { uniqueId } from "lodash";
import {
  cloneElement,
  FC,
  ReactElement,
  Ref,
  useCallback,
  useRef,
  useState,
} from "react";

export type WithTooltipProps = {
  /** Tooltip text */
  text: string | null;
  /** Must accept a ref, not have a CSS 'display: contents', and accept aria-attributes, onMouseEnter, onMouseLeave, onFocus and onBlur as props */
  children: ReactElement;
  /** For elements that need their tooltip displayed immediately on hover */
  instant?: boolean;
  /** Tooltip offset. Defaults to 4 pixels. */
  offset?: number;
  placement?: Placement;
  /** Required to preserve the ref of the cloned child element. Pass the same ref that you pass to the child element. */
  elementRef?: Ref<HTMLElement>;
};

const WithTooltip: FC<WithTooltipProps> = ({
  children,
  text,
  instant = false,
  offset: offsetValue = 4,
  placement = "top",
  elementRef,
}) => {
  const isDisabled = !text;

  const idRef = useRef(uniqueId());

  const [open, setOpen] = useState(false);

  const onOpenChange = useCallback(
    (open: boolean) => setOpen(open && !isDisabled),
    [isDisabled]
  );

  const { x, y, refs, strategy, context } = useFloating({
    placement,
    open,
    onOpenChange,
    middleware: [offset(offsetValue), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  // Registers this tooltip in the surrounding FloatingDelayGroup, if any
  const { delay } = useDelayGroup(context, { id: idRef.current });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, {
      delay: instant ? 0 : delay,
      restMs: 500,
    }),
    useFocus(context),
    useRole(context, { role: "tooltip" }),
    useDismiss(context, { referencePress: true }),
  ]);

  const mergedReferenceRef = useMergeRefs([
    refs.setReference,
    ...(elementRef ? [elementRef] : []),
  ]);

  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      {cloneElement(
        children,
        {
          ...getReferenceProps({
            ...(children.props as Record<string, unknown>),
            ref: mergedReferenceRef,
          }),
          tooltip: text,
        } as Record<string, unknown>
      )}
      <FloatingPortal>
        <AnimatePresence>
          {open && !isDisabled && (
            <motion.div
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={
                // When in "grouped phase", make the transition faster
                typeof delay === "object" && delay.open === 1
                  ? { duration: 0.1 }
                  : { type: "spring", damping: 20, stiffness: 300 }
              }
              className="z-50 pointer-events-none px-4 py-2 shadow-lg rounded-md bg-neutral-900/90 text-neutral-50 dark:bg-neutral-100/90 dark:text-neutral-900 backdrop-blur-lg text-sm max-w-[236px] w-max"
              {...getFloatingProps({
                ref: refs.setFloating,
                style: {
                  position: strategy,
                  top: y ?? "",
                  left: x ?? "",
                },
              })}
            >
              {text && (
                <div className="flex-1 text-on-surface-inverse">{text}</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </FloatingPortal>
    </>
  );
};

export default WithTooltip;
