# Four-delivery warehouse results

Compared independent A* with reactive detours (baseline) and CBS using four delivery cells instead of one. Each pair used the same scenario and a 5,000-tick run limit. Throughput is completed orders divided by elapsed simulation ticks.

## Setup

- Used the existing warehouse map with 63 rows and 161 columns.
- Delivery cells are (5, 5), (5, 155), (57, 5), and (57, 155), using zero-based row and column coordinates.
- Each delivery cell is near the outer corner of one quadrant, with open space around it.
- The 20-order scenarios assign five orders to each delivery cell. Agent capacity is five items.
- CBS used a 150-tick planning horizon and a 200-node expansion limit for the initial comparisons.

The saved executables for the 2-agent comparison, the 4–10-agent comparison, and the initial 20-agent experiment are identical. The later 20-agent CBS rerun increased the expansion limit to 1,000.

## 20-order comparison

| Agents | Planner | Completed orders | Ticks | Orders/tick | Outcome |
|---:|---|---:|---:|---:|---|
| 2 | Baseline | 1/20 | 5,000 | 0.00020 | Tick limit |
| 2 | CBS | 20/20 | 2,384 | 0.00839 | Finished |
| 4 | Baseline | 20/20 | 1,434 | 0.01395 | Finished |
| 4 | CBS | 20/20 | 1,524 | 0.01312 | Finished |
| 6 | Baseline | 20/20 | 1,055 | 0.01896 | Finished |
| 6 | CBS | 20/20 | 1,047 | 0.01910 | Finished |
| 8 | Baseline | 20/20 | 867 | 0.02307 | Finished |
| 8 | CBS | 20/20 | 996 | 0.02008 | Finished |
| 10 | Baseline | 9/20 | 5,000 | 0.00180 | Tick limit |
| 10 | CBS | 20/20 | 1,084 | 0.01845 | Finished |

[2-agent runs](../four_deliveries_2_agents_20261123_095534/) · [4-, 6-, 8-, and 10-agent runs](../four_deliveries_comparison_20261123_100905/)

CBS completed every order at all five agent counts. Baseline finished sooner with 4 and 8 agents. CBS finished eight ticks sooner with 6 agents.

The 2-agent baseline run kept moving but stopped making progress. Replay tracing showed the agents approaching each other, choosing detours, and meeting again on another row. Both repeated this pattern instead of reaching their deliveries. The run completed only one order. This was a repeated movement cycle, not a slow route-planning call.

Compared with the [single-delivery results](../week9/README.md), the 8-agent baseline improved from 17 completed orders to all 20. The 10-agent baseline improved from 3 to 9, and CBS completed all 20 instead of stopping during planning. The 2-agent baseline performed worse. Changing delivery locations also changes travel distances and routes, so these results do not isolate congestion alone.

## 20 agents and 400 orders

This scenario uses the same map and four delivery cells. The original 20 orders were repeated to create 400 orders, with 100 assigned to each delivery cell. Inventory quantities were increased to cover demand. Agent capacity remained five items.

| Planner | CBS expansion limit | Completed orders | Ticks | Orders/tick | Outcome |
|---|---:|---:|---:|---:|---|
| Baseline | — | 17/400 | 5,000 | 0.00340 | Tick limit |
| CBS | 200 | 0/400 at last log | 200 at last log | — | CBS search limit |
| CBS | 1,000 | 2/400 at last log | 300 at last log | — | CBS search limit |

[Initial baseline and CBS runs](../four_deliveries_20_agents_400_orders_20261123_101937/) · [CBS rerun with 1,000 expansions](../four_deliveries_20_agents_400_orders_cbs_nodes1000_20261123_103525/)

Both CBS runs exited with code 1 before printing final totals. Their table entries show the last saved progress message, not the exact failure tick or final completed-order count. Final throughput is unavailable for those runs.

## Why the larger CBS runs stopped

Separate traces of the failing runs showed:

- With 200 expansions, CBS failed during the step from tick 237 to 238, after one order had completed. It reached the expansion limit with 201 candidate plans still queued.
- With 1,000 expansions, CBS got past that failure but stopped during the step from tick 354 to 355, after three orders had completed. It reached the expansion limit with 999 candidate plans still queued.

At both failures, all agents found initial individual paths within the 150-tick planning horizon. CBS then ran out of expansions while resolving conflicts between those paths. Waiting agents occupied cells along the routes needed by active agents. The pickup was still reachable around them, so the reachability check did not request a step aside or provide a backup goal for these attempts.

The higher expansion limit allowed more progress, but did not finish the larger workload. These failures do not prove that no conflict-free routes exist; the search stopped at its configured limit.

## Week 10 wide-aisle comparison

Both planners used the wide-aisle map, four delivery cells, and a 5,000-tick run limit. The 2- through 10-agent scenarios had 20 orders each. The 100-agent scenario had 1,000 orders. All runs used Week 10 (`e72cbf9`), with a 150-tick CBS planning horizon and a 1,000-node expansion limit.

| Agents | Baseline completed | Baseline ticks | Baseline outcome | CBS completed | CBS ticks | CBS outcome |
|---:|---:|---:|---|---:|---:|---|
| 2 | 20/20 | 2,403 | Finished | 20/20 | 2,519 | Finished |
| 4 | 20/20 | 1,505 | Finished | 20/20 | 1,573 | Finished |
| 6 | 20/20 | 1,019 | Finished | 20/20 | 1,094 | Finished |
| 8 | 20/20 | 813 | Finished | 20/20 | 1,039 | Finished |
| 10 | 20/20 | 702 | Finished | 20/20 | 1,148 | Finished |
| 100 | 53/1,000 | 5,000 | Tick limit | 0/1,000 at failure | 61 at failure | CBS expansion limit |

Both planners finished all 20 orders at every agent count from 2 through 10. Baseline finished in fewer simulation ticks in each of those runs. At 100 agents, baseline reached the tick limit. CBS stopped before its first progress update. A separate trace showed that it failed during the step from tick 61 to 62, with zero completed orders and 946 candidate plans still queued after 1,000 expansions.

[Week 10 wide-aisle runs](../four_deliveries_wide_aisles_week10_20261124_145430/)

| Agents | Baseline replay | CBS replay |
|---:|---|---|
| 2 | [Baseline](../../demo/wide_aisles_2_agents_20_orders_baseline.json) | [CBS](../../demo/wide_aisles_2_agents_20_orders_cbs.json) |
| 4 | [Baseline](../../demo/wide_aisles_4_agents_20_orders_baseline.json) | [CBS](../../demo/wide_aisles_4_agents_20_orders_cbs.json) |
| 6 | [Baseline](../../demo/wide_aisles_6_agents_20_orders_baseline.json) | [CBS](../../demo/wide_aisles_6_agents_20_orders_cbs.json) |
| 8 | [Baseline](../../demo/wide_aisles_8_agents_20_orders_baseline.json) | [CBS](../../demo/wide_aisles_8_agents_20_orders_cbs.json) |
| 10 | [Baseline](../../demo/wide_aisles_10_agents_20_orders_baseline.json) | [CBS](../../demo/wide_aisles_10_agents_20_orders_cbs.json) |

## Wide aisles with 50 orders and distributed pickups

![Simulation ticks to finish 50 orders for baseline and CBS at 2, 4, 8, and 10 agents](../wide_aisles_50_orders_distributed_pickups_20261126_153532/finish_ticks.png)

Both planners finished all 50 orders at every agent count. Baseline took fewer simulation ticks in each run.

## 10 agents and 1,000 orders on the wide-aisle map

Both planners used the same multi-item workload, four delivery cells, and a 60,000-tick run limit. The CBS rerun raised the planning horizon from 150 to 200 ticks and kept the expansion limit at 1,000 nodes.

| Planner | CBS planning horizon | Completed orders | Ticks | Orders/tick | CPU time | Outcome |
|---|---:|---:|---:|---:|---:|---|
| Baseline | — | 462/1,000 | 60,000 | 0.00770 | [3:04:45.89](Baseline_10Agent_1000Order.png) | Tick limit |
| CBS | 150 | 4/1,000 at failure | 427 at failure | — | — | Planning horizon |
| CBS | 200 | 1,000/1,000 | 42,609 | 0.02347 | [4:13:31.08](CBS_10Agent_1000Order.png) | Finished |

![Completed orders in the 1,000-order run for baseline and CBS with a 200-tick planning horizon](wide_aisles_1000_order_completion.png)

Baseline finished 462 orders before reaching the 60,000-tick limit. CBS finished all 1,000 in 42,609 ticks with a 200-tick planning horizon.

CPU times come from Activity Monitor and measure processor time used by each run. The runs completed different amounts of work, so the totals describe each run as recorded.

[Initial baseline and CBS runs](../four_deliveries_10_agents_1000_orders_wide_aisles_week10_20261124_163946/) · [CBS rerun with a 200-tick horizon](../four_deliveries_10_agents_1000_orders_wide_aisles_cbs_horizon200_nodes1000_20261125_083700/)

Baseline completed its last order at tick 13,048 and stopped moving at tick 13,231. The trace showed that agent 3 still owned delivery cell (7, 5) while waiting for pickup (7, 132). Agent 5 still owned that pickup while waiting to deliver at (7, 5). At both cells, the owner tried to leave through a cell occupied by a waiting agent. The permission check kept each waiting agent in place until the owner left, so neither owner could take its planned exit. The other agents stayed blocked through tick 60,000.

With the 150-tick horizon, CBS stopped after pickup handling during the step from tick 427 to 428. The saved summary last reported four completed orders at tick 400, and a separate trace confirmed that count at failure. Agent 6 needed 159 moves to get from pickup (7, 132) to delivery (76, 5). CBS stopped while building its initial paths for that planning call, before expanding any candidate plans. The 200-tick horizon covered that route, and the rerun finished all 1,000 orders with the same expansion budget.

[1,000-order baseline replay](../../demo/wide_aisles_10_agents_1000_orders_baseline.json) · [1,000-order CBS replay with a 200-tick horizon](../../demo/wide_aisles_10_agents_1000_orders_cbs_horizon200.json)

## Findings

Four delivery cells helped several runs finish, but did not remove pickup queues or repeated detours. CBS completed the 20-order scenarios with up to 10 agents, while the 20-agent workload still exceeded its search limits. Baseline avoided the CBS search cost but could continue moving without completing more orders.

These are individual runs on fixed scenarios. Simulation ticks measure movement time, not the wall-clock time spent planning.

## Archive

The narrow-aisle baseline stopped moving at tick 208 and completed zero orders by tick 5,000. [Replay](archive/coordination_experiments/four_deliveries_2_agents_narrow_aisles_horizon200_nodes100_20261124_105521/baseline/replay.json) · [Summary](archive/coordination_experiments/four_deliveries_2_agents_narrow_aisles_horizon200_nodes100_20261124_105521/baseline/summary.txt)

The earlier narrow-aisle 100-agent runs with row starts and spread starts are saved under [starting positions](archive/starting_positions/).
