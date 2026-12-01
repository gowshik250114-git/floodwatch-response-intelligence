import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Detection, ReviewStatus } from "@/types";
import { classColor } from "@/utils/format";

export const REVIEW_LABELS: Record<ReviewStatus, string> = {
  pending: "Pending review",
  verified: "Verified",
  rejected: "Rejected",
};

interface Props {
  detections: Detection[];
  /** When given, each row gets a review-status control. */
  reviewOf?: ((id: string) => ReviewStatus) | undefined;
  onReview?: ((id: string, status: ReviewStatus) => void) | undefined;
  onHover?: ((id: string | null) => void) | undefined;
  emptyText: string;
}

const fmt = (n: number) => (Math.abs(n) <= 1.5 ? n.toFixed(3) : String(Math.round(n)));

export function DetectionTable({ detections, reviewOf, onReview, onHover, emptyText }: Props) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Object class</TableHead>
            <TableHead>Confidence</TableHead>
            <TableHead>Bounding box (x1, y1, x2, y2)</TableHead>
            <TableHead>Size</TableHead>
            {reviewOf && <TableHead>Detection status</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {detections.length === 0 && (
            <TableRow>
              <TableCell colSpan={reviewOf ? 6 : 5} className="py-8 text-center text-muted-foreground">
                {emptyText}
              </TableCell>
            </TableRow>
          )}
          {detections.map((d) => (
            <TableRow key={d.id} onMouseEnter={() => onHover?.(d.id)} onMouseLeave={() => onHover?.(null)}>
              <TableCell className="font-mono text-xs">{d.id}</TableCell>
              <TableCell>
                <span className="flex items-center gap-2 font-medium">
                  <span className="size-2.5 rounded-sm" style={{ background: classColor(d.label) }} />
                  {d.label}
                </span>
              </TableCell>
              <TableCell>
                {d.confidence === null ? (
                  <span className="text-muted-foreground">Not provided</span>
                ) : (
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-info" style={{ width: `${d.confidence * 100}%` }} />
                    </span>
                    <span className="font-mono text-xs">{(d.confidence * 100).toFixed(1)}%</span>
                  </span>
                )}
              </TableCell>
              <TableCell className="font-mono text-xs">
                {d.box ? [d.box.x1, d.box.y1, d.box.x2, d.box.y2].map(fmt).join(", ") : "Not provided"}
              </TableCell>
              <TableCell className="font-mono text-xs">
                {d.box ? `${fmt(d.box.x2 - d.box.x1)} × ${fmt(d.box.y2 - d.box.y1)}` : "n/a"}
              </TableCell>
              {reviewOf && (
                <TableCell>
                  <Select value={reviewOf(d.id)} onValueChange={(v) => onReview?.(d.id, v as ReviewStatus)}>
                    <SelectTrigger className="h-8 w-36" aria-label={`Status of ${d.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(REVIEW_LABELS) as ReviewStatus[]).map((s) => (
                        <SelectItem key={s} value={s}>{REVIEW_LABELS[s]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
